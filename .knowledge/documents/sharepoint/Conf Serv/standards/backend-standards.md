# Backend Standards — Python & Django

These standards apply to **every** backend module, service, and utility in the project.

---

## Framework

- All Python projects **must** use the **Django** framework.
- Use Django REST Framework (DRF) or Graphene-Django for API layers as appropriate.

## Code Quality

- All code **must** conform to **PEP 8** style guidelines.
- Maximum line length: 88 characters (Black-compatible).
- Use meaningful, descriptive variable and function names in English.

## Static Analysis

- **Pyright** must be used for static type checking.
- Every function and method **must** include type annotations for parameters and return values.
- The codebase must pass Pyright in **strict** mode with zero errors before any merge.

## Architecture — SOLID Principles

The project architecture **must** follow SOLID principles:

| Principle | Expectation |
|---|---|
| **S** — Single Responsibility | Each class/module handles exactly one concern. |
| **O** — Open/Closed | Modules are open for extension, closed for modification. |
| **L** — Liskov Substitution | Subtypes must be substitutable for their base types. |
| **I** — Interface Segregation | Prefer many small, specific interfaces over one large interface. |
| **D** — Dependency Inversion | Depend on abstractions, not concrete implementations. |

## Business Logic — Service Layer

- **All** business logic must reside in a dedicated `services/` directory.
- Services must be stateless and reusable across views, commands, and tasks.
- A service function should do **one thing** and do it well.
- Views/controllers should be thin — they call services, they do not contain logic.

```
app/
├── models/
├── services/          # ← All business logic lives here
│   ├── booking.py
│   ├── invoice.py
│   └── notification.py
├── views/
├── serializers/
└── urls.py
```

## Utilities

- A project-level `util/` (or `utils/`) directory must exist for shared, cross-cutting helpers.
- Utilities must be pure functions wherever possible (no side effects).
- Examples: date formatting, string sanitisation, unit conversion helpers.

## Additional Rules

- Never hardcode secrets, API keys, or credentials. Use environment variables or a secrets manager.
- All database queries should be optimised — avoid N+1 queries.
- Use Django migrations for every schema change; never alter the database manually.
