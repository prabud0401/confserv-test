"""
Incremental download from the Highgate ConfServ SharePoint document library.

Keeps a local mirror of this folder (.knowledge/sharepoint/) in sync without
re-downloading unchanged files: each DriveItem is keyed by Graph id; we skip
download when eTag + size (and path) still match the last run.

Requirements (same venv as backend):
  pip install -r requirements.txt

Auth: Azure Key Vault kv-bluocn-cstmr-prod (AzureCliCredential in development,
DefaultAzureCredential otherwise), secrets:
  scrt-blueocean-tenant-id
  scrt-blueocean-general-app-reg-client-id
  scrt-blueocean-general-app-reg-client-secret

Or set AZURE_TENANT_ID, AZURE_CLIENT_ID, AZURE_CLIENT_SECRET.

Usage (from repo root or backend folder):
  python .knowledge/sharepoint/sync_sharepoint.py
  python .knowledge/sharepoint/sync_sharepoint.py --dry-run
  python .knowledge/sharepoint/sync_sharepoint.py --force
  python .knowledge/sharepoint/sync_sharepoint.py --prune   # delete local files removed from SharePoint
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
from pathlib import Path
from typing import Any, Optional

import msal
import requests

# -----------------------------------------------------------------------------
# Paths: mirror root = directory containing this script (the SharePoint tree).
# -----------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
STATE_NAME = ".sharepoint-sync-state.json"
STATE_PATH = SCRIPT_DIR / STATE_NAME

# Never delete these when using --prune (local tooling only).
PRUNE_SKIP_NAMES = {STATE_NAME, "sync_sharepoint.py"}

GRAPH_BASE = "https://graph.microsoft.com/v1.0"
SITE_PATH = os.environ.get(
    "SHAREPOINT_SITE_PATH",
    "blueoceansp.sharepoint.com:/sites/HighgateConfServ",
)
VAULT_URL = "https://kv-bluocn-cstmr-prod.vault.azure.net/"

INVALID_WIN_CHARS = re.compile(r'[<>:"/\\|?*\x00-\x1f]')


def _reconfigure_stdio() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8", errors="replace")
            sys.stderr.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass


def _sanitize_segment(name: str) -> str:
    name = INVALID_WIN_CHARS.sub("_", name)
    return name.strip() or "_unnamed"


def _load_credentials() -> tuple[str, str, str]:
    tenant_id = os.getenv("AZURE_TENANT_ID", "")
    client_id = os.getenv("AZURE_CLIENT_ID", "")
    client_secret = os.getenv("AZURE_CLIENT_SECRET", "")

    if tenant_id and client_id and client_secret:
        return tenant_id, client_id, client_secret

    try:
        from azure.identity import AzureCliCredential, DefaultAzureCredential
        from azure.keyvault.secrets import SecretClient

        env = os.getenv("ENVIRONMENT", "production")
        credential = (
            AzureCliCredential() if env == "development" else DefaultAzureCredential()
        )
        client = SecretClient(vault_url=VAULT_URL, credential=credential)
        tenant_id = str(client.get_secret("scrt-blueocean-tenant-id").value)
        client_id = str(client.get_secret("scrt-blueocean-general-app-reg-client-id").value)
        client_secret = str(
            client.get_secret("scrt-blueocean-general-app-reg-client-secret").value
        )
    except Exception as exc:
        print(
            "Could not load Key Vault or env credentials:",
            exc,
            file=sys.stderr,
        )
        raise SystemExit(1) from exc

    return tenant_id, client_id, client_secret


def _get_token(tenant_id: str, client_id: str, client_secret: str) -> str:
    app = msal.ConfidentialClientApplication(
        client_id=client_id,
        authority=f"https://login.microsoftonline.com/{tenant_id}",
        client_credential=client_secret,
    )
    result = app.acquire_token_for_client(scopes=["https://graph.microsoft.com/.default"])
    if "access_token" not in result:
        print("MSAL failed:", result.get("error_description", result), file=sys.stderr)
        raise SystemExit(1)
    return str(result["access_token"])


def _headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def _get_json(
    session: requests.Session,
    url: str,
    params: Optional[dict[str, Any]] = None,
) -> dict[str, Any]:
    r = session.get(url, params=params or {}, timeout=120)
    if r.status_code != 200:
        print(f"GET {url} -> {r.status_code}\n{r.text[:2000]}", file=sys.stderr)
        raise SystemExit(1)
    return r.json()


def _load_state() -> dict[str, Any]:
    if not STATE_PATH.is_file():
        return {"version": 1, "items": {}}
    try:
        data = json.loads(STATE_PATH.read_text(encoding="utf-8"))
        if not isinstance(data.get("items"), dict):
            data["items"] = {}
        return data
    except Exception:
        return {"version": 1, "items": {}}


def _save_state(state: dict[str, Any]) -> None:
    tmp = STATE_PATH.with_suffix(".tmp")
    tmp.write_text(json.dumps(state, indent=2, sort_keys=True), encoding="utf-8")
    tmp.replace(STATE_PATH)


def _item_signature(item: dict[str, Any]) -> tuple[str, Optional[int], str]:
    """Return (eTag, size, lastModified) for comparison."""
    etag = str(item.get("eTag") or item.get("@odata.etag") or "")
    size = item.get("size")
    if size is not None:
        try:
            size = int(size)
        except (TypeError, ValueError):
            size = None
    lm = str(item.get("lastModifiedDateTime") or "")
    return etag, size, lm


def _should_skip(
    item_id: str,
    rel_path: str,
    item: dict[str, Any],
    prev: Optional[dict[str, Any]],
    local_path: Path,
    force: bool,
) -> bool:
    if force:
        return False
    etag, size, lm = _item_signature(item)
    if not local_path.is_file():
        return False
    if not prev:
        return False
    if prev.get("path") != rel_path:
        return False
    if prev.get("eTag") != etag:
        return False
    if size is not None and prev.get("size") != size:
        return False
    if lm and prev.get("lastModified") != lm:
        return False
    return True


def _walk_children(
    session: requests.Session,
    url: str,
) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    next_url: Optional[str] = url
    next_params: Optional[dict[str, Any]] = None
    while next_url:
        data = _get_json(session, next_url, next_params)
        out.extend(data.get("value", []))
        next_url = data.get("@odata.nextLink")
        next_params = None
    return out


def sync(
    *,
    dry_run: bool,
    force: bool,
    prune: bool,
) -> None:
    tenant_id, client_id, client_secret = _load_credentials()
    token = _get_token(tenant_id, client_id, client_secret)
    session = requests.Session()
    session.headers.update(_headers(token))

    site_url = f"{GRAPH_BASE}/sites/{SITE_PATH}"
    site = _get_json(session, site_url)
    site_id = site["id"]

    drive = _get_json(session, f"{GRAPH_BASE}/sites/{site_id}/drive")
    drive_id = drive["id"]

    state = _load_state()
    items_map: dict[str, Any] = state.setdefault("items", {})
    seen_ids: set[str] = set()
    remote_rel_paths: set[str] = set()

    downloaded = 0
    skipped = 0
    folders = 0

    def handle_file(child: dict[str, Any], rel: str) -> None:
        nonlocal downloaded, skipped
        cid = child["id"]
        seen_ids.add(cid)
        remote_rel_paths.add(rel.replace("\\", "/"))
        local_path = SCRIPT_DIR / Path(*rel.split("/"))
        prev = items_map.get(cid)

        if _should_skip(cid, rel, child, prev, local_path, force):
            skipped += 1
            items_map[cid] = {"path": rel, **_sig_dict(child)}
            return

        if dry_run:
            print(f"[dry-run] would fetch: {rel}")
            items_map[cid] = {"path": rel, **_sig_dict(child)}
            downloaded += 1
            return

        local_path.parent.mkdir(parents=True, exist_ok=True)
        content_url = f"{GRAPH_BASE}/drives/{drive_id}/items/{cid}/content"
        r = session.get(content_url, timeout=300)
        if r.status_code != 200:
            print(
                f"Download failed {r.status_code} for {rel}: {r.text[:500]}",
                file=sys.stderr,
            )
            raise SystemExit(1)
        local_path.write_bytes(r.content)
        items_map[cid] = {"path": rel, **_sig_dict(child)}
        downloaded += 1
        print(f"OK {rel} ({len(r.content)} bytes)")

    def walk_container(children_url: str, rel_prefix: str) -> None:
        nonlocal folders
        for child in _walk_children(session, children_url):
            cid = child["id"]
            name = _sanitize_segment(child.get("name") or "unnamed")
            rel = f"{rel_prefix}/{name}" if rel_prefix else name

            if "folder" in child:
                folders += 1
                sub = f"{GRAPH_BASE}/drives/{drive_id}/items/{cid}/children"
                walk_container(sub, rel)
            elif "file" in child:
                handle_file(child, rel)

    root_children_url = f"{GRAPH_BASE}/drives/{drive_id}/root/children"
    walk_container(root_children_url, "")

    # Drop manifest entries for items removed from SharePoint
    removed_keys = [k for k in items_map if k not in seen_ids]
    for k in removed_keys:
        del items_map[k]

    if not dry_run:
        _save_state(state)

    print(
        f"Done. Downloaded: {downloaded}, skipped (unchanged): {skipped}, "
        f"folders visited: {folders}, manifest entries: {len(items_map)}"
    )

    if prune:
        deleted = 0
        for p in SCRIPT_DIR.rglob("*"):
            if not p.is_file():
                continue
            if p.name in PRUNE_SKIP_NAMES:
                continue
            try:
                rel = p.relative_to(SCRIPT_DIR).as_posix()
            except ValueError:
                continue
            if rel not in remote_rel_paths:
                if dry_run:
                    print(f"[dry-run] would delete orphan: {rel}")
                else:
                    p.unlink()
                    print(f"Deleted orphan: {rel}")
                deleted += 1
        print(f"Prune: removed {deleted} local file(s).")


def _sig_dict(item: dict[str, Any]) -> dict[str, Any]:
    etag, size, lm = _item_signature(item)
    out: dict[str, Any] = {"eTag": etag, "lastModified": lm}
    if size is not None:
        out["size"] = size
    return out


def main() -> None:
    _reconfigure_stdio()
    ap = argparse.ArgumentParser(description="Incremental SharePoint → local sync")
    ap.add_argument(
        "--dry-run",
        action="store_true",
        help="List actions without writing files or state",
    )
    ap.add_argument(
        "--force",
        action="store_true",
        help="Re-download all files regardless of cached eTag",
    )
    ap.add_argument(
        "--prune",
        action="store_true",
        help="Delete local files that no longer exist on SharePoint (careful)",
    )
    args = ap.parse_args()
    t0 = time.perf_counter()
    sync(dry_run=args.dry_run, force=args.force, prune=args.prune)
    print(f"Elapsed: {time.perf_counter() - t0:.1f}s")


if __name__ == "__main__":
    main()
