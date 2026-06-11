# Performance & Efficiency Standards

Every implementation decision must consider runtime and resource efficiency.

---

## Algorithm Efficiency

- Be conscious of **Big O** complexity for every algorithm and data-structure choice.
- Prefer O(n) or better for operations on collections. Justify any O(n²) or worse with a documented reason.
- Use appropriate data structures: sets for membership checks, dictionaries for keyed lookups, heaps for priority queues.
- Profile before optimising — measure first, then improve the hot path.

## Asynchronous Tasks

- Long-running or non-blocking work **must** be offloaded to background **Workers**.
- Use the **Fire and Forget** pattern for tasks where the caller does not need the result immediately (e.g., sending emails, generating reports, syncing external systems).
- Workers must be idempotent — safe to retry without side effects.
- Use a task queue (e.g., Celery, Bull, or the project's designated queue) to dispatch and monitor worker jobs.

## Real-Time Updates

- When the client needs live status changes (e.g., booking status, job progress), use **Socket connections** (WebSockets or SSE).
- Do not poll the server on a timer as a substitute for sockets — polling is acceptable only as a fallback when sockets are unavailable.
- Socket events should carry minimal payloads — send IDs and deltas, not full objects.

## Database Performance

- Index columns that appear in `WHERE`, `ORDER BY`, and `JOIN` clauses.
- Avoid N+1 queries — use `select_related` / `prefetch_related` (Django) or equivalent.
- Paginate all list endpoints; never return unbounded result sets.

## Frontend Performance

- Lazy-load routes and heavy components with `React.lazy` and `Suspense`.
- Memoise expensive computations with `useMemo` and `useCallback` where profiling shows benefit.
- Keep bundle sizes small — audit dependencies regularly and remove unused packages.

## Additional Rules

- Set and enforce API response-time budgets (e.g., < 200 ms for standard endpoints).
- Log slow queries and slow endpoints automatically for review.
- Load-test critical paths before every major release.
