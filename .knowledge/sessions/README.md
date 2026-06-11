# `sessions/` — per-developer session logs

To avoid **merge conflicts** when multiple people work in `.knowledge`, each person keeps their dated work under **their own folder**, not in the `sessions/` root.

## Layout

```text
sessions/
  README.md                 ← you are here
  <your-username>/          ← one folder per developer (Azure DevOps / git identity)
    YYYY-MM-DD_short-topic/
      SESSION.md            ← or session-notes.md, MEETING.md, etc.
      ...
```

### Examples

| Path | Meaning |
|------|--------|
| `sessions/prabudeva/2026-04-22_engineering-auth-parity/` | MSAL/JWT + shared EC access (product work) |
| `sessions/prabudeva/2026-04-22_knowledge-sessions-layout/` | Why/ how we **namespaced** `sessions/prabudeva/` and updated the hub (meta) |
| `sessions/prabudeva/2026-04-23_azure-repos-git-sync/` | Azure DevOps **force-push**, merge abort, which repos synced |
| `sessions/prabudeva/2026-04-27_delphi-field-research/` | Salesforce **Delphi/NIHRM** objects, fields, `describe`/SOQL vs `client.py` |
| `sessions/prabudeva/2026-05-12_internal-enterprise-portal-ui-spec/` | Neutral **internal portal UI** tokens/layout handoff for design agents (`internal-enterprise-portal-ui-spec.md`) |
| `sessions/jdoe/2026-05-01_api-hardening/` | Another dev’s session (illustrative) |

Use a **date prefix** plus a **short topic slug** so folders sort chronologically and stay readable in PRs.

## Rules

1. **Do not** add new session folders directly under `sessions/` (root). Always use `sessions/<username>/...`.
2. **Team-wide or “official”** narratives can still live in `DEMO_AND_ROADMAP.md` and the root `README.md`; for schema dumps see `reference/`; link *into* a personal session folder when a deep dive is needed.
3. If you **rename** your Azure DevOps / git username, add a one-line note in your old folder’s main doc pointing to the new path (or keep the old folder name in git for history—your choice).

## This repo

- **`prabudeva/`** — session notes and baselines for Prabudeva Udayasooriya’s ConfServ workstreams. The **convention and doc sweep** is recorded in **`prabudeva/2026-04-22_knowledge-sessions-layout/SESSION.md`**.

When other developers clone, they add **`sessions/<their-username>/`** for their own dated folders without colliding with `prabudeva/`.
