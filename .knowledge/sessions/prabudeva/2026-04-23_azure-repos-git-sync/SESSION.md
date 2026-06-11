# Session: Azure Repos — `dev` sync, force-push, merge

| Field | Value |
|--------|--------|
| **Session folder** | `sessions/prabudeva/2026-04-23_azure-repos-git-sync/` |
| **Primary doc** | `SESSION.md` (this file) |
| **Owner** | Prabudeva Udayasooriya |

## Context

Local `dev` on **backend** had **diverged** from `origin/dev` (local commits including auth + `.knowledge` work vs seven commits on the remote). A **`git pull` / merge** into the old `conf_serv_project` layout conflicted with upstream’s move to **`config/`** (settings, URLs, CI). Goal was to **publish local `dev`** and optionally **replace** remote `dev` without carrying the messy merge.

## What we did

1. **Aborted** the incomplete merge (`git merge --abort`) so the working tree returns to **pre-merge local `dev`** (e.g. `conf_serv_project/`, `user/` app, `.knowledge` updates). **Do not leave** a half-merged state in the repo.
2. Attempted **`git push --force-with-lease origin dev`** on the backend to make `origin/dev` match local `dev`.

## Outcome by repo

| Repo | Result |
|------|--------|
| **`highgate_conference_services`** | **`dev` pushed** successfully to `origin` (local ahead commits published). |
| **`frontend.highgate_conference_services`** | **Up to date** with `origin/dev` — nothing to push. |
| **`backend.highgate_conference_services`** | **Force-push rejected** by Azure DevOps — see below. |

## Backend: TF401027 (force-push denied)

```
remote rejected: dev -> dev (TF401027: You need the Git 'ForcePush' permission to perform this action.)
```

- **Meaning:** Your identity does not have **Force push (rewrite history)** on **`refs/heads/dev`** for this repo (or branch policy blocks it).
- **Implication:** You **cannot** replace remote `dev` entirely from this account without a **Project / repo admin** changing permissions or branch policies.

## Recommended next steps (backend)

1. **Preferred (no force):** Push a **new branch** from current work and open a **PR** into `dev`:
   ```bash
   git push -u origin dev:refs/heads/dev-local-YYYY-MM-DD
   ```
   Complete the PR in Azure DevOps (resolve any policy requirements).

2. **If the team agrees to overwrite `dev`:** A **Project Administrator** (Repos → **Permissions** / **Policies**) must grant **Force push** for your user or group on `dev`, or temporarily relax the policy — then `git push --force-with-lease origin dev` can succeed.

3. **Re-integrate upstream later:** When you need **both** local auth work **and** upstream’s `config/` refactor, plan a **dedicated merge or rebase** session: port `user/` + MSAL/JWT settings into `config/settings.py` and `config/urls.py`, update imports (`config.auth` vs `conf_serv_project.auth`), run tests — do not merge half-finished.

## Related

- **`sessions/prabudeva/2026-04-22_engineering-auth-parity/SESSION.md`** — what the backend `user/` + auth stack is meant to deliver.
- **`PROJECT_REFERENCE.md` §1** — Azure DevOps permission note (consolidated).
