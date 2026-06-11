# Changelog

## [Repo cleanup] - 2026-05-19
### Changed
- Shared `event_item_rows` module for event-item SELECT/build (routes, extraction, email)
- Changelog persistence: `get_last_change_for_item`, `set_item_acceptance` (admin + portal)
### Removed
- Unreferenced `data/sample_booking_pull_naturals2go.json` and `data/beo_field_analysis.csv`

## [AI Version 2] - 2026-03-24
### Fixed
- Fix EventOut schema: Decimal fields (function_room_rental, fb_minimum) now serialize correctly as float
- Fix SubmissionOut, FieldApprovalOut, RevisionOut schemas: FK fields use _id suffix for proper UUID serialization
- Fix PortalLinkOut, AuditLogOut schemas: FK fields use _id suffix for proper UUID serialization
- Fix HotelMenuOut schema: price field now serializes correctly as float

## [AI Version 1] - 2026-03-23
### Added
- Django project setup with Django Ninja API framework
- 11 database models: ConfServEvent, ConfServSubmission, ConfServRevision, ConfServFieldApproval, ConfServMenuSelection, ConfServAVSelection, ConfServSetupSelection, ConfServUploadedDocument, ConfServAuditLog, ConfServPortalLink, ConfServHotelBranding, ConfServHotelMenu
- Service layer: event_service, submission_service, portal_service
- API endpoints: Events (4), Submissions (12), Portal (7) 
- Request/response schemas with Pydantic validation
- Test suite: 47 tests across happy_path, edge_cases, worst_cases
- CORS configuration for frontend integration
- Environment variable support via python-dotenv
