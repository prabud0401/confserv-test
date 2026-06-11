# ConfServ — Delphi Sync Management Runbook

**Audience:** Developers, Hotel Admin
**Last updated:** 2026-06-02

The Delphi sync pulls booking and property data from Amadeus Delphi (Salesforce) into ConfServ's local mirror tables in Azure SQL.

---

## How the Sync Works

```
Delphi / Salesforce
    ↓  OAuth2 token (client credentials)
    ↓  SOQL query for bookings, events, property items
    ↓
Django backend (conference_services/booking_mirror/sync/ + delphi/)
    ↓  upsert rows via raw SQL
    ↓
[confserv] mirror tables in Azure SQL
  - booking_mirror_booking
  - booking_mirror_booking_event
  - booking_mirror_event_item
  - booking_mirror_property_item
  - booking_mirror_document_section
  - booking_mirror_beo_document
  - confserv_property
```

---

## Triggering a Sync

### Via the Staff Portal (Hotel Admin)
1. Log in → **Settings → Delphi Sync**
2. Click **Sync Now**
3. Watch the sync log — green = success, red = error with detail

### Via the API
```bash
curl -X POST https://highgate-conference-services.blueoceansp.ai/api/booking-events/bookings/sync-today \
  -H "Authorization: Bearer <jwt_token>"
```

Response includes `synced_count`, `errors`, `duration_ms`.

### Via Django management command (server-side)
```bash
cd backend.highgate_conference_services
python manage.py sync_delphi_bookings --hotel-code BARDO
```

---

## Sync Configuration

Relevant env vars in backend `.env`:

| Var | Description |
|-----|-------------|
| `DELPHI_ORG` | Delphi Salesforce org identifier |
| `DELPHI_SF_ORG` | Alternative Salesforce org ID |
| `SSO_CLIENT_ID` | Azure AD app client ID (used for MSAL — not Delphi OAuth) |

Delphi OAuth2 credentials are stored in **Azure Key Vault** and resolved at startup. Ask Prabudeva for the Key Vault secret names.

---

## Sync Schedule

The sync is currently **manual** (triggered via portal or API). Automated scheduling is planned (Azure Pipelines scheduled trigger or Azure Logic App). When configured, the schedule is:
- **Nightly sync:** 02:00 UTC — full property + booking pull
- **On-demand:** any time via portal or API

---

## Checking Sync Health

### Portal
- The **Delphi sync age pill** on the bookings list shows `Last synced: X hours ago`
- Green = recent, amber = >12h, red = >24h

### Database
```sql
SELECT TOP 20
    salesforce_id,
    booking_name,
    last_synced_at,
    arrival_date
FROM [confserv].[booking_mirror_booking]
ORDER BY last_synced_at DESC
```

### API
```bash
GET /api/booking-events/bookings/full?property_id=1
# Check last_synced_at field in response
```

---

## Syncing the Property Workbook (Catalog)

The property catalog (menu items, AV, setup, document sections) is synced separately from the **Delphi AI workbook** (Excel):

### Via Portal
1. **Settings → Property → [Hotel Bardo]**
2. Click **Sync Workbook** or **Pull Templates**
3. This calls `POST /api/booking-events/properties/{property_id}/sync-workbook`

### Via API
```bash
curl -X POST .../api/booking-events/properties/sync-workbook \
  -H "Authorization: Bearer <token>"
```

### When to re-sync the workbook
- After Ileana / the team updates the Delphi AI mapping Excel file
- After catalog items are added/removed in Delphi
- After section order changes are requested

---

## Troubleshooting

### Bookings not appearing after sync

1. Check Delphi: is the booking **Definite** status? (only Definite bookings sync by default)
2. Check hotel code: is the booking assigned to the correct property (`BARDO`)?
3. Check sync log in portal — look for SOQL or auth errors
4. Run a manual sync and watch the response

### Authentication errors

```
Salesforce: INVALID_SESSION_ID or invalid_grant
```
- The Delphi OAuth2 token has expired or the secret rotated
- Check Key Vault for `delphi-client-secret` (or equivalent secret name)
- Re-authenticate: update Key Vault secret and restart the backend

### SOQL query errors

```
SOQL_EXCEPTION: ...
```
- A field referenced in the query was renamed or removed in Delphi
- Check `conference_services/booking_mirror/specs/` for field definitions
- Update the affected SOQL query in `conference_services/booking_mirror/delphi/`

### Sync partial (some bookings missing)

- Check Delphi sandbox vs production config (`DELPHI_ORG`)
- Check that the app's Salesforce Connected App has correct permissions
- Booking may be in an unexpected status — check Delphi directly

### Azure SQL firewall blocks sync

Error: `40615` or connection timeout
- The backend server's IP must be whitelisted in Azure SQL → Networking
- In production (Azure App Service), use the App Service outbound IP ranges

---

## Rollback: Resetting Mirror Data

If the mirror tables have corrupted or stale data:

```sql
-- Preview what will be deleted (Definite bookings for BARDO)
SELECT COUNT(*) FROM [confserv].[booking_mirror_booking]
WHERE hotel_code = 'BARDO'

-- Clear mirror and re-sync (use with caution in production)
DELETE FROM [confserv].[booking_mirror_event_item]
WHERE booking_event_id IN (
    SELECT e.id FROM [confserv].[booking_mirror_booking_event] e
    JOIN [confserv].[booking_mirror_booking] b ON b.id = e.booking_id
    WHERE b.hotel_code = 'BARDO'
)
-- Then delete events, then bookings in reverse FK order
-- Then trigger a fresh sync
```

> **Warning:** Only clear mirror data if you are sure a fresh sync will restore it correctly. Extraction results and booking jobs that reference mirror IDs will also be affected.

---

## Related docs

- [Backend Django Structure](./backend-django-structure.md) — sync code location
- [Database Migration Runbook](./db-migration-runbook.md) — running SQL on Azure SQL
- [Env Vars Reference](./env-vars-reference.md) — Delphi-related env vars
