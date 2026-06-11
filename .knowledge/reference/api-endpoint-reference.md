# ConfServ — API Endpoint Reference

**Base URL:** `https://highgate-conference-services.blueoceansp.ai/api/` (prod)
**Local dev:** `http://localhost:8010/api/`
**Framework:** Django Ninja (OpenAPI-compatible — Swagger UI at `/api/docs`)
**Auth:** JWT Bearer token (except portal routes and login). Obtain via `/api/user/login-password` or MSAL SSO flow.
**Last updated:** 2026-06-02

---

## Auth routes (`/api/auth/`)

These are Django views, not Ninja routes.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/auth/login/` | None | Redirects to MSAL SSO login page |
| GET | `/api/auth/callback/` | None | MSAL OAuth2 callback — sets session, redirects to frontend |

---

## User & Access routes (`/api/user/`)

### Authentication

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/user/login-password` | None | JWT login with email + password. Returns `access` + `refresh` tokens. |
| POST | `/api/user/logout` | JWT | Invalidates session |
| GET | `/api/user/get-logged-in-user` | JWT | Returns current user: id, email, role, permissions, properties, url_prefix |
| PATCH | `/api/user/me` | JWT | Update own profile (first_name, last_name, receive_emails) |

### Portal Roles

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/user/portal-roles` | JWT | List all portal roles |
| POST | `/api/user/portal-roles` | JWT | Create a new role |
| PATCH | `/api/user/portal-roles/{role_id}` | JWT | Update role name/description/url_prefix |
| DELETE | `/api/user/portal-roles/{role_id}` | JWT | Delete role |
| GET | `/api/user/portal-roles/{role_id}/permissions` | JWT | Get permission IDs for a role |
| PUT | `/api/user/portal-roles/{role_id}/permissions` | JWT | Replace permission set for a role |
| GET | `/api/user/portal-permissions` | JWT | List all available permissions |

### Portal Access (User Management)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/user/portal-access` | JWT | List all user access records |
| POST | `/api/user/portal-access` | JWT | Grant portal access to a user (creates/links user, assigns role) |
| GET | `/api/user/portal-access/{access_id}` | JWT | Get access record detail (includes permissions, properties) |
| PATCH | `/api/user/portal-access/{access_id}` | JWT | Update access record (role, active, portfolio_wide, receive_emails) |
| DELETE | `/api/user/portal-access/{access_id}` | JWT | Revoke access |
| PUT | `/api/user/portal-access/{access_id}/properties` | JWT | Replace property assignments for a user |
| GET | `/api/user/portal-properties` | JWT | List properties the current user can manage |

---

## Booking Mirror routes (`/api/booking-events/`)

These routes expose data from the Delphi mirror tables. All require JWT auth unless noted.

### Bookings

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/booking-events/bookings/full` | JWT | List all bookings for accessible properties. Supports filters: `status`, `property_id`, `arrival_after`, `owner_id`, `job_status`. |
| GET | `/api/booking-events/bookings/{booking_id}` | JWT | Single booking detail |
| POST | `/api/booking-events/bookings/sync-today` | JWT | Trigger Delphi → mirror sync for today's data |
| GET | `/api/booking-events/properties` | JWT | List properties (brief) |
| GET | `/api/booking-events/properties/full` | JWT | List properties with full detail |
| GET | `/api/booking-events/properties/{property_id}` | JWT | Single property detail |
| POST | `/api/booking-events/properties/sync-workbook` | JWT | Sync property catalog from Delphi AI workbook |
| GET | `/api/booking-events/properties/{property_id}/templates` | JWT | Document templates for property |
| GET | `/api/booking-events/properties/{property_id}/items` | JWT | Catalog items for property (menus, AV, setup) |
| GET | `/api/booking-events/properties/{property_id}/document-sections` | JWT | BEO document sections config |
| GET | `/api/booking-events/properties/{property_id}/section-rev-classes` | JWT | Section revenue classes |
| POST | `/api/booking-events/properties/{property_id}/pull-templates` | JWT | Pull templates from Delphi |

### Events

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/booking-events` | JWT | List events (filterable) |
| GET | `/api/booking-events/bookings/{booking_id}/events` | JWT | Events for a specific booking |

### Event Items (BEO line items)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/booking-events/event-items/full` | JWT | All event items (with filters) |
| GET | `/api/booking-events/events/{event_id}/items` | JWT | Items for a specific event |
| GET | `/api/booking-events/bookings/{booking_id}/event-items` | JWT | All items for all events in a booking |
| POST | `/api/booking-events/event-items` | JWT | Add a new event item |
| PATCH | `/api/booking-events/event-items/{item_id}` | JWT | Update item (quantity, price, description, section) |
| DELETE | `/api/booking-events/event-items/{item_id}` | JWT | Delete single item |
| DELETE | `/api/booking-events/events/{mirror_event_id}/event-items` | JWT | Delete all items for an event |
| DELETE | `/api/booking-events/bookings/{mirror_booking_id}/event-items` | JWT | Delete all items for a booking |
| POST | `/api/booking-events/event-items/{item_id}/accept` | JWT | Accept (lock) an item |
| DELETE | `/api/booking-events/event-items/{item_id}/accept` | JWT | Un-accept an item |

### Changelog

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/booking-events/event-items/{item_id}/changelog` | JWT | Change history for an item |
| GET | `/api/booking-events/event-items/{item_id}/last-change` | JWT | Most recent change for an item |
| GET | `/api/booking-events/bookings/{booking_id}/changelog` | JWT | All changes for a booking |
| POST | `/api/booking-events/event-items/changelog/{entry_id}/approve` | JWT | Approve a changelog entry |
| POST | `/api/booking-events/event-items/changelog/{entry_id}/reject` | JWT | Reject a changelog entry |

### BEO Documents

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/booking-events/bookings/{booking_id}/beo-documents` | JWT | BEO documents for a booking |
| GET | `/api/booking-events/beo-documents/full` | JWT | All BEO documents |

### Extraction Sources

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/booking-events/bookings/{booking_id}/extraction-source` | JWT | Extraction job summary for a booking |
| GET | `/api/booking-events/bookings/{booking_id}/extraction-source-file/{job_id}` | JWT | Download extraction source file |
| GET | `/api/booking-events/event-items/{item_id}/extraction-source` | JWT | Extraction source for a specific item |

---

## Job / Initiation routes (`/api/booking-events/jobs/`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/booking-events/jobs` | JWT | List all booking jobs |
| GET | `/api/booking-events/jobs/queue` | JWT | Jobs queue (enriched with booking data) |
| GET | `/api/booking-events/jobs/{job_id}` | JWT | Single job detail |
| GET | `/api/booking-events/bookings/{booking_id}/job` | JWT | Get job for a booking |
| PATCH | `/api/booking-events/jobs/{job_id}` | JWT | Update job (assigned_owner, status) |
| POST | `/api/booking-events/jobs/{job_id}/ensure-session-link` | JWT | Ensure portal session link exists (create if missing) |
| POST | `/api/booking-events/jobs/{job_id}/initiate` | JWT | **Initiate booking** — send portal invite email to client |
| POST | `/api/booking-events/jobs/{job_id}/emails/send` | JWT | Send a custom email for a job |
| GET | `/api/booking-events/jobs/{job_id}/emails` | JWT | List emails for a job |
| GET | `/api/booking-events/extraction-jobs/by-booking` | JWT | Extraction jobs grouped by booking |

---

## Client Portal routes (`/api/booking-events/portal/{session_token}/`)

These routes are used by the client portal. **No authentication required** — access is controlled by the `session_token` in the URL path.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/booking-events/portal/{token}/emails` | None | Client's email thread |
| POST | `/api/booking-events/portal/{token}/emails/send` | None | Client sends a message to CS |
| POST | `/api/booking-events/portal/{token}/upload` | None | Upload a document (PDF/Word) for extraction |
| POST | `/api/booking-events/portal/{token}/extract/{job_id}` | None | Trigger AI extraction on uploaded document |
| GET | `/api/booking-events/portal/{token}/extract/{job_id}/status` | None | Poll extraction job status |
| GET | `/api/booking-events/portal/{token}/extract/{job_id}/source-file` | None | Download uploaded source file |
| POST | `/api/booking-events/portal/{token}/extract/{job_id}/apply` | None | Apply extraction results to event items |
| GET | `/api/booking-events/portal/{token}/event-items/{item_id}/last-change` | None | Last change for an item |
| GET | `/api/booking-events/portal/{token}/changelog` | None | Full changelog for client's booking |
| POST | `/api/booking-events/portal/{token}/event-items/{item_id}/accept` | None | Client accepts a suggested item |
| PATCH | `/api/booking-events/portal/{token}/event-items/{item_id}` | None | Client edits an event item |
| POST | `/api/booking-events/portal/{token}/event-items` | None | Client adds an event item |
| DELETE | `/api/booking-events/portal/{token}/event-items/{item_id}` | None | Client removes an event item |

---

## Catalog Portal Config routes (`/api/booking-events/`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/booking-events/properties/{property_id}/catalog-config/sections` | JWT | Get catalog section config for property |
| GET | `/api/booking-events/properties/{property_id}/catalog-config/items` | JWT | Get catalog item config |
| PUT | `/api/booking-events/properties/{property_id}/catalog-config/sections/reorder` | JWT | Reorder BEO sections |
| PATCH | `/api/booking-events/properties/{property_id}/catalog-config/sections/{section_id}` | JWT | Update section (show_external, show_internal) |
| PATCH | `/api/booking-events/properties/{property_id}/catalog-config/items/{item_id}` | JWT | Update item flags |
| PUT | `/api/booking-events/properties/{property_id}/catalog-config/items/bulk` | JWT | Bulk update item flags |

---

## Table Views routes (`/api/table-views/`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/table-views/` | JWT | List table view column configs |
| PATCH | `/api/table-views/` | JWT | Update column config (sort_order, hidden, width) |

---

## Internal routes (`/api/internal/`)

**Restricted to System Admin role.**

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/internal/rlm_delphi_field_mapping/` | JWT | List Delphi field mappings |
| GET | `/api/internal/` (DDL) | JWT | Internal DDL table browser |

---

## Notes

- **Full API docs (Swagger UI):** `/api/docs` — available when `DEBUG=True`
- **JWT token refresh:** Use `POST /api/auth/token/refresh` (SimpleJWT standard endpoint) with `{"refresh": "<token>"}`
- **Property scoping:** All booking mirror endpoints automatically filter by the authenticated user's accessible properties. Hotel Admins see all properties; CS Staff see only assigned properties.
- **Session token expiry:** Client portal session tokens expire after a configured TTL. Expired tokens return `403`. CS staff can re-initiate to generate a new link.
