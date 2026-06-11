# Git & Branching Standards

These rules govern how source control is managed across every project.

---

## Main Branches

| Branch | Purpose | Deploys To |
|---|---|---|
| `main` | Production-ready code | Production cloud environment |
| `dev` | Integration branch for ongoing work | Development/staging cloud environment |

- `main` and `dev` are **protected branches**. Direct pushes are not allowed.
- All changes reach these branches exclusively through **pull requests (PRs)** that pass CI checks.

## AI Agent Branches

When an AI agent performs work, it **must** use a dedicated branch:

- Naming convention: `ai-agent-v1`, `ai-agent-v2`, `ai-agent-v3`, etc.
- Increment the version number for each distinct task or iteration.
- The agent must **never** commit directly to `dev` or `main`.

### Workflow for AI Agent Changes

1. Create a new branch from `dev` (e.g., `ai-agent-v12`).
2. Make all changes on that branch.
3. Push the branch and open a PR into `dev`.
4. A human reviewer must approve the PR before merge.

## Human Feature Branches

- Use descriptive names: `feature/booking-calendar`, `fix/duplicate-email-bug`.
- Branch from `dev`, PR back into `dev`.
- Delete the branch after merge.

## Commit Messages

- Write clear, imperative-mood messages: *"Add booking confirmation endpoint"*, not *"Added booking confirmation endpoint"*.
- Reference ticket/issue numbers where applicable: `[PROJ-42] Add booking confirmation endpoint`.

## Merge Rules

- Squash-merge feature branches to keep `dev` history clean.
- Only fast-forward or merge-commit from `dev` into `main` for releases.
- Never force-push to `dev` or `main`.

## Additional Rules

- Tag every production release on `main` with a semantic version: `v1.2.0`.
- Keep branches short-lived — merge or close within a few days.
- Resolve merge conflicts locally before pushing.
