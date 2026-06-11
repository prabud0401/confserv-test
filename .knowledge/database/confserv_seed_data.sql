-- Minimal baseline for a new Azure SQL DB after [confserv] DDL (see confserv_create_tables.sql).
-- Assumes dbo.* tables already exist from Django migrations (sessions, JWT, etc.).
--
-- Seeds:
--   • One region + one placeholder property (for property-scoped RBAC later)
--   • Portal roles: admin + user (`python manage.py seed_portal_roles` compatibility)
--   • Sample users (`[confserv].[users]`) — MSAL login; passwords are unusable placeholders
--   • Allow-list (`[confserv].[cs_portal_user_access]`) so `/api/user/...` RBAC recognises the emails
SET NOCOUNT ON;
SET QUOTED_IDENTIFIER ON;
GO

SET IDENTITY_INSERT [confserv].[cs_region] ON;
GO
INSERT INTO [confserv].[cs_region]
    ([region_id], [region_code], [region_name], [region_description], [leadership_label], [sort_order], [is_active])
VALUES
    (1, N'US-EAST', N'US East', N'Default seeded region.', NULL, 0, 1);
GO
SET IDENTITY_INSERT [confserv].[cs_region] OFF;
GO

SET IDENTITY_INSERT [confserv].[confserv_property] ON;
GO
INSERT INTO [confserv].[confserv_property]
    ([id], [region_id], [salesforce_id], [property_name], [property_address], [property_contact], [property_timezone], [is_active])
VALUES
    (1, 1, NULL, N'Demo Hotel / Property', N'', N'', N'America/New_York', 1);
GO
SET IDENTITY_INSERT [confserv].[confserv_property] OFF;
GO

SET IDENTITY_INSERT [confserv].[cs_portal_role] ON;
GO
INSERT INTO [confserv].[cs_portal_role]
    ([portal_role_id], [name], [description], [landing_permission_key], [url_prefix], [created_at], [is_system])
VALUES
    (1, N'admin', N'Portal administrator — manage access list', N'manage.bookings', N'admin', SYSUTCDATETIME(), 1),
    (2, N'user', N'Standard portal user — CS bookings landing', N'cs.bookings', N'user', SYSUTCDATETIME(), 1);
GO
SET IDENTITY_INSERT [confserv].[cs_portal_role] OFF;
GO

SET IDENTITY_INSERT [confserv].[users] ON;
GO
INSERT INTO [confserv].[users]
    ([id], [password], [last_login], [is_superuser], [guid], [email], [first_name], [last_name], [created_at], [updated_at], [is_deleted])
VALUES
    (1, N'!', NULL, 0, N'84f7a17d134f4607a42661f648327c6c', N'HassanM@blueoceansp.ai', N'Hassan', N'M', SYSUTCDATETIME(), SYSUTCDATETIME(), 0),
    (2, N'!', NULL, 0, N'8fc94695b7aa4a28b1d73fa4eaa5321e', N'PrabudevaU@blueoceansp.ai', NULL, NULL, SYSUTCDATETIME(), SYSUTCDATETIME(), 0);
GO
SET IDENTITY_INSERT [confserv].[users] OFF;
GO

SET IDENTITY_INSERT [confserv].[cs_portal_user_access] ON;
GO
INSERT INTO [confserv].[cs_portal_user_access]
    ([portal_user_access_id], [email], [portal_role_id], [portfolio_wide], [is_active], [created_at], [updated_at], [receive_emails])
VALUES
    (1, N'HassanM@blueoceansp.ai', 1, 1, 1, SYSUTCDATETIME(), SYSUTCDATETIME(), 1),
    (2, N'PrabudevaU@blueoceansp.ai', 1, 1, 1, SYSUTCDATETIME(), SYSUTCDATETIME(), 1);
GO
SET IDENTITY_INSERT [confserv].[cs_portal_user_access] OFF;
GO

-- Table view catalog: admin.bookings (column prefs per user in confserv_user_table_preference)
IF NOT EXISTS (SELECT 1 FROM [confserv].[confserv_table_view] WHERE view_key = N'admin.bookings')
INSERT INTO [confserv].[confserv_table_view]
    (view_key, label, description, portal_scope, source_table, catalog_version, is_active)
VALUES
    (N'admin.bookings', N'Bookings', N'Admin CS booking list', N'admin', N'booking_mirror_booking', 1, 1);
GO

-- Portal page/section permissions (also: python manage.py seed_portal_permissions)
MERGE [confserv].[cs_portal_permission] AS t
USING (VALUES
    (N'workspace.client', N'Client Portal', N'Customer BEO portal workspace', N'Workspaces', 1),
    (N'workspace.cs', N'Conference Services', N'CS operator workspace', N'Workspaces', 2),
    (N'workspace.manage', N'Management', N'Internal tools workspace', N'Workspaces', 3),
    (N'cs.bookings', N'CS Bookings', N'View and manage bookings', N'Conference Services', 10),
    (N'cs.inbox', N'CS Inbox', N'Inbox and job queue', N'Conference Services', 20),
    (N'cs.calendar', N'Calendar', N'Calendar view', N'Conference Services', 25),
    (N'cs.dashboard', N'CS Dashboard', N'Dashboard overview', N'Conference Services', 30),
    (N'cs.reports', N'Reports', N'Reports and analytics', N'Conference Services', 35),
    (N'cs.settings', N'CS Settings', N'Table columns and preferences', N'Conference Services', 40),
    (N'cs.user_approvals', N'User approvals', N'Review and approve Delphi users pending portal access', N'Conference Services', 41),
    (N'cs.clients', N'Clients', N'Manage client contacts and portal invitations', N'Conference Services', 42),
    (N'cs.notifications.view', N'View notifications', N'See bell inbox and open alerts', N'Notifications', 80),
    (N'cs.notifications.act', N'Act on notifications', N'Resolve, dismiss, and create manual alerts', N'Notifications', 81),
    (N'manage.jobs', N'Manage CS Jobs', N'Booking job queue', N'Management', 110),
    (N'manage.bookings', N'Manage Bookings', N'Mirror bookings', N'Management', 120),
    (N'manage.properties', N'Manage Properties', N'Property catalogue', N'Management', 130),
    (N'manage.delphi_mapping', N'Delphi Mapping', N'RLM Delphi field mapping', N'Management', 140),
    (N'manage.users', N'User Access', N'Portal users and RBAC', N'Management', 150),
    (N'manage.user_approvals', N'User approvals', N'Review and approve Delphi users pending portal access', N'Management', 151),
    (N'manage.tables', N'DB Tables', N'Database table browser', N'Management', 160),
    (N'manage.notifications', N'Notification settings', N'Edit notification types, titles, and message templates', N'Notifications', 170)
) AS s ([key], label, description, category, sort_order)
ON t.[key] = s.[key]
WHEN MATCHED THEN
    UPDATE SET label = s.label, description = s.description, category = s.category, sort_order = s.sort_order
WHEN NOT MATCHED THEN
    INSERT ([key], label, description, category, sort_order)
    VALUES (s.[key], s.label, s.description, s.category, s.sort_order);
GO

-- Grant admin role all portal permissions
INSERT INTO [confserv].[cs_portal_role_permission] (portal_role_id, permission_id)
SELECT 1, p.permission_id
FROM [confserv].[cs_portal_permission] p
WHERE NOT EXISTS (
    SELECT 1 FROM [confserv].[cs_portal_role_permission] rp
    WHERE rp.portal_role_id = 1 AND rp.permission_id = p.permission_id
);
GO
