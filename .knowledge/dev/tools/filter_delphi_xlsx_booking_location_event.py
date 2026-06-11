#!/usr/bin/env python3
"""Filter Delphi AI mapping .xlsx for Location / Booking / Booking Event → JSON (three artifacts).

Step 1 — **All** rows from workbook whose ``endpoint_name`` is one of the three NIHRM objects
(written to ``*.all.json`` by default).

Step 2 — **Selected for booking-mirror DB** — keep only workbook rows whose
``attribute_api_name`` matches the fields the backend persists by default
(see ``backend.highgate_conference_services/booking_mirror/mirror_specs.py`` +
``booking_lookup`` on Booking Event). Rows not present in the workbook are listed under
``missing_from_workbook``.

Step 3 — **Needed only** → ``*.needed_only.json``: keys ``property``, ``booking``, ``event`` only;
each lists ``salesforce_object`` and ``fields`` with ``api_name``, ``label``, ``salesforce_type`` (no compound_key).

Requires ``highgate_conference_services`` (for ``confserv_rlm``) on ``sys.path`` and, for selection,
``backend.highgate_conference_services`` (for ``booking_mirror`` imports matching live defaults).
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

_TARGETS = frozenset(
    {
        "nihrm__Location__c",
        "nihrm__Booking__c",
        "nihrm__BookingEvent__c",
    }
)

_SOBJECT_TO_ROLE: tuple[tuple[str, str], ...] = (
    ("nihrm__Location__c", "property"),
    ("nihrm__Booking__c", "booking"),
    ("nihrm__BookingEvent__c", "event"),
)


def _payload_needed_only(
    *,
    source_xlsx: str,
    selected_rows_by_sobject: dict[str, list[dict]],
    missing: dict[str, list[str]],
) -> dict[str, object]:
    """Minimal JSON — only mirror-relevant SF fields grouped as property / booking / event."""

    grouped: dict[str, object] = {
        "_about": (
            "Only fields needed for the booking mirror (`booking_mirror_*` tables + SOQL). "
            "Regenerate: python tools/filter_delphi_xlsx_booking_location_event.py <workbook>"
        ),
        "source_xlsx": source_xlsx,
    }
    for sobject, role in _SOBJECT_TO_ROLE:
        rows = selected_rows_by_sobject.get(sobject, [])
        grouped[role] = {
            "salesforce_object": sobject,
            "fields": [
                {
                    "api_name": r["attribute_api_name"],
                    "label": r.get("label") or "",
                    "salesforce_type": r.get("salesforce_type") or "",
                }
                for r in rows
            ],
        }
    if missing:
        grouped["missing_from_workbook_allowlist_but_not_listed"] = missing
    return grouped


def _booking_mirror_allowlist(backend: Path | None) -> dict[str, frozenset[str]]:
    """SF API names selected for `[confserv].booking_mirror_*` (defaults when env overrides unset)."""
    if backend is not None and backend.is_dir():
        p = str(backend.resolve())
        if p not in sys.path:
            sys.path.insert(0, p)
        try:
            from booking_mirror import field_map_env as fm
            from booking_mirror import mirror_specs as ms

            out: dict[str, frozenset[str]] = {}
            for ep, tup in ms.mirrored_field_catalog().items():
                names = frozenset(f.sf_name for f in tup)
                if ep.strip() == fm.SOBJECT_EVENT.strip():
                    names = names | frozenset([fm.BOOKING_LOOKUP_FIELD.strip()])
                out[ep.strip()] = names
            return out
        except Exception as exc:  # noqa: BLE001
            print(f"WARNING: could not import booking_mirror ({exc}); using hard-coded allowlist.", file=sys.stderr)

    return {
        "nihrm__Location__c": frozenset({"Id", "Name"}),
        "nihrm__Booking__c": frozenset({"Id", "Name"}),
        "nihrm__BookingEvent__c": frozenset(
            {
                "Id",
                "Name",
                "nihrm__Booking__c",
                "nihrm__StartDate__c",
                "nihrm__StartTime12Hour__c",
                "nihrm__StatusName__c",
                "nihrm__ForecastAttendance__c",
                "nihrm__GuaranteedAttendance__c",
            }
        ),
    }


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "xlsx",
        nargs="?",
        default=str(
            Path(__file__).resolve().parents[1]
            / "sessions"
            / "prabudeva"
            / "delphi_ai_mapping_output"
            / "delphi_ai_field_mapping_highgate.xlsx"
        ),
        help="Path to delphi_ai_field_mapping_*.xlsx",
    )
    p.add_argument(
        "--out-all",
        default="",
        help="JSON path for step 1 (all three objects). Default: <stem>_location_booking_event.all.json beside xlsx",
    )
    p.add_argument(
        "--out-selected",
        default="",
        help="JSON path for step 2 (DB mirror column candidates). Default: <stem>_location_booking_event.selected.json",
    )
    p.add_argument(
        "--out-needed-only",
        default="",
        help="Minimal JSON — property/booking/event only. Default: <stem>_location_booking_event.needed_only.json",
    )
    p.add_argument(
        "-o",
        "--out",
        default="",
        help="DEPRECATED alias for --out-all (backward compatible)",
    )
    args = p.parse_args()
    path = Path(args.xlsx)
    if not path.is_file():
        sys.exit(f"File not found: {path}")

    script_root = Path(__file__).resolve().parent.parent  # `.knowledge_confserv`
    umbrella_candidates = [
        script_root.parents[3] / "ConfServ" / "highgate_conference_services",
        Path(r"D:\BlueOcean main\ConfServ\highgate_conference_services"),
    ]
    umbrella = next((u for u in umbrella_candidates if u.is_dir()), None)
    if umbrella is None:
        sys.exit(
            "Cannot find umbrella repo ``highgate_conference_services`` (needs confserv_rlm). "
            "Clone it or edit umbrella_candidates in this script."
        )
    backend_candidates = [
        script_root.parents[3] / "ConfServ" / "backend.highgate_conference_services",
        Path(r"D:\BlueOcean main\ConfServ\backend.highgate_conference_services"),
    ]
    backend = next((b for b in backend_candidates if b.is_dir()), None)

    sys.path.insert(0, str(umbrella))
    from confserv_rlm.excel_workbook_to_mappings import load_mappings_from_xlsx

    mappings, skipped = load_mappings_from_xlsx(path, sheet_name="Lookup", extractable_only=False)

    by_ep: dict[str, list[dict]] = {k: [] for k in _TARGETS}
    for m in mappings:
        ep = m["endpoint_name"]
        if ep not in _TARGETS:
            continue
        by_ep[ep].append(
            {
                "attribute_api_name": m["attribute_api_name"],
                "label": m.get("label") or "",
                "salesforce_type": m.get("salesforce_type") or "",
                "compound_key": m["compound_key"],
                "extractable_from_client_documents": bool(
                    m.get("extractable_from_client_documents", False)
                ),
            }
        )
    for ep in by_ep:
        by_ep[ep].sort(key=lambda r: r["attribute_api_name"].lower())

    allow = _booking_mirror_allowlist(backend)
    selected: dict[str, list[dict]] = {k: [] for k in _TARGETS}
    workbook_names: dict[str, set[str]] = {k: set() for k in _TARGETS}
    for ep, rows in by_ep.items():
        want = allow.get(ep, frozenset())
        workbook_names[ep] = {r["attribute_api_name"] for r in rows}
        for r in rows:
            if r["attribute_api_name"] in want:
                selected[ep].append(dict(r))

    missing: dict[str, list[str]] = {}
    for ep in sorted(_TARGETS):
        want = allow.get(ep, frozenset())
        wb = workbook_names.get(ep, set())
        miss = sorted(n for n in want if n not in wb)
        if miss:
            missing[ep] = miss

    stem = path.parent / f"{path.stem}_location_booking_event"
    out_all = Path(args.out_all or args.out) if (args.out_all or args.out) else Path(str(stem) + ".all.json")
    out_selected = Path(args.out_selected) if args.out_selected else Path(str(stem) + ".selected.json")
    out_needed = Path(args.out_needed_only) if args.out_needed_only else Path(str(stem) + ".needed_only.json")

    meta = {
        "source_xlsx": str(path.resolve()),
        "skipped_rows": skipped,
        "endpoints": {
            "property_location": "nihrm__Location__c",
            "booking": "nihrm__Booking__c",
            "booking_event": "nihrm__BookingEvent__c",
        },
        "backend_for_allowlist": str(backend.resolve()) if backend else None,
    }

    payload_all = {
        **meta,
        "step": "1_all_rows_for_three_objects_from_workbook",
        "field_counts": {ep: len(by_ep[ep]) for ep in sorted(by_ep.keys())},
        "fields_by_endpoint": by_ep,
    }
    payload_selected = {
        **meta,
        "step": "2_selected_booking_mirror_db_columns_matching_workbook_rows",
        "allowlist_sf_api_names_by_endpoint": {k: sorted(v) for k, v in sorted(allow.items())},
        "field_counts_selected": {ep: len(selected[ep]) for ep in sorted(selected.keys())},
        "fields_by_endpoint_selected": {ep: selected[ep] for ep in sorted(selected.keys())},
        "missing_from_workbook_add_manually_if_needed": missing,
        "hint": (
            "If `missing_from_workbook` lists SF names your org uses, add them via env DELPHI_BE_* "
            "and mirror_specs / DDL—or confirm the workbook export is incomplete."
        ),
    }

    payload_needed = _payload_needed_only(
        source_xlsx=str(path.resolve()),
        selected_rows_by_sobject=selected,
        missing=missing,
    )

    out_all.write_text(json.dumps(payload_all, indent=2), encoding="utf-8")
    out_selected.write_text(json.dumps(payload_selected, indent=2), encoding="utf-8")
    out_needed.write_text(json.dumps(payload_needed, indent=2), encoding="utf-8")
    print(f"Step 1 (all):     {out_all} — counts: {payload_all['field_counts']}")
    print(f"Step 2 (selected):{out_selected} — counts: {payload_selected['field_counts_selected']}")
    print(
        "Step 3 (needed-only):",
        str(out_needed),
        "—",
        {role: len(selected[so]) for so, role in _SOBJECT_TO_ROLE},
    )
    if missing:
        print("Missing allowlist fields in workbook (see selected JSON):", missing)


if __name__ == "__main__":
    main()
