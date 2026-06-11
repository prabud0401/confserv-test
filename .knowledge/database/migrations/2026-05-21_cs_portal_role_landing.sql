-- cs_portal_role.landing_permission_key — role designer landing page (Roles & access UI)
-- Safe to re-run (idempotent). Apply to dev + prod after deploy.

IF COL_LENGTH('[confserv].[cs_portal_role]', 'landing_permission_key') IS NULL
BEGIN
    ALTER TABLE [confserv].[cs_portal_role]
    ADD landing_permission_key NVARCHAR(50) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;
END
GO

-- Baseline landing routes for system roles (only where unset)
UPDATE [confserv].[cs_portal_role]
SET landing_permission_key = N'manage.bookings'
WHERE name = N'admin' AND (landing_permission_key IS NULL OR LTRIM(RTRIM(landing_permission_key)) = N'');
GO

UPDATE [confserv].[cs_portal_role]
SET landing_permission_key = N'cs.bookings'
WHERE name = N'user' AND (landing_permission_key IS NULL OR LTRIM(RTRIM(landing_permission_key)) = N'');
GO
