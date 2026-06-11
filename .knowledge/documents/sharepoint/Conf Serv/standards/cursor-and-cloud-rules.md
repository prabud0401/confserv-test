# Cursor & Cloud Environment Rules

These rules enforce quality gates and security practices across Cursor IDE and cloud deployment pipelines.

---

## Strict Linting

- **Pyright** (strict mode) and **PEP 8** checks must pass with **zero** violations before a PR is eligible for merge.
- The CI pipeline must block merge automatically on any linting failure.
- Frontend linting (ESLint with the project's TypeScript ruleset) must also pass with zero errors.
- Warnings should be treated as errors in CI — do not allow warning accumulation.

## Service Isolation

- Service logic (the `services/` layer) must remain **completely isolated** from:
  - Views / controllers
  - Serializers / DTOs
  - Models (services receive and return plain data or typed objects, not ORM instances unless explicitly designed)
- A service must never import from another app's views or serializers.
- If two services need to share logic, extract it into a shared utility or a dedicated sub-service.

## Component Modularity (Frontend)

- Every React component must be **self-contained** and importable without hidden dependencies.
- Components must not depend on global variables or window-level state outside of the Redux store.
- Shared UI primitives (buttons, inputs, modals) must live in a `components/shared/` or `components/ui/` directory.
- Page-level components compose shared components — they should contain layout and orchestration, not low-level UI logic.

## Credential Security

- **Never** hardcode API keys, tokens, passwords, database connection strings, or any secret in source code.
- Use environment variables (`.env` files locally, vault/secrets manager in cloud).
- `.env` files must be listed in `.gitignore` — they must never be committed.
- Rotate credentials immediately if they are ever exposed in a commit, even on a private branch.
- Use scoped, least-privilege credentials for every service and integration.

## Deployment Rules

- All deployments to cloud environments must go through the CI/CD pipeline — no manual deployments.
- `dev` branch auto-deploys to the development/staging environment.
- `main` branch deploys to production only after explicit approval.
- Rollback procedures must be documented and tested for every service.

## Additional Rules

- Enable branch protection rules on `dev` and `main` in the repository settings.
- Require at least one human approval on every PR.
- Audit logs must be enabled for all cloud resources.
