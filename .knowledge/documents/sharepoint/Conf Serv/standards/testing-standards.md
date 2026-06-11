# Testing Standards

Every piece of code **must** have accompanying tests. Untested code is not eligible for merge.

---

## Tools

| Layer | Tool |
|---|---|
| Backend (Python/Django) | **Pytest** |
| Frontend (React/TypeScript) | **Vitest** |

- Use the tool's built-in assertion library — do not add a second assertion library.
- Use factories or fixtures for test data setup; avoid duplicating setup logic across test files.

## Testing Layers

All three layers are **mandatory** for every feature:

### Unit Tests

- Test individual functions, methods, and components in isolation.
- Mock all external dependencies (database, APIs, file system).
- Aim for fast execution — unit tests should complete in milliseconds.

### Integration Tests

- Test how modules interact with each other and with real (or close-to-real) dependencies.
- For the backend, use Django's `TestCase` with an in-memory or test database.
- For the frontend, test component trees that include child components and Redux state.

### End-to-End (E2E) Tests

- Test critical user workflows from start to finish.
- Cover the most important business flows (e.g., create a booking, process a payment).
- E2E tests may be slower; run them in CI but keep the suite focused on high-value paths.

## Test Scenario Organisation

Inside each test directory, organise test files into **three sub-folders**:

```
tests/
├── happy_path/        # Expected, normal-use scenarios
│   └── test_create_booking.py
├── edge_cases/        # Boundary conditions, unusual but valid inputs
│   └── test_booking_date_boundary.py
└── worst_cases/       # Failure modes, invalid input, system errors
    └── test_booking_service_unavailable.py
```

| Folder | What to Test |
|---|---|
| `happy_path/` | The standard, expected flow works correctly. |
| `edge_cases/` | Boundary values, empty inputs, maximum lengths, timezone edges, etc. |
| `worst_cases/` | Network failures, invalid payloads, permission denials, timeout handling. |

## Coverage

- Strive for **≥ 80 %** line coverage on business-critical services.
- Coverage alone is not the goal — meaningful assertions matter more than hitting a number.

## Naming Conventions

- Test files: `test_<module_name>.py` (backend) or `<ComponentName>.test.tsx` (frontend).
- Test functions: `test_<what_is_being_tested>_<expected_outcome>`.
  - Example: `test_create_booking_returns_confirmation_number`.

## Additional Rules

- Tests must be deterministic — no reliance on real clocks, random values, or external services without mocking.
- Every bug fix must include a regression test that reproduces the original bug.
- CI pipeline must block merge on any test failure.
