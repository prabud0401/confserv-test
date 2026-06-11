-- EM-2: Add user_kind to confserv_external_user + seed client notification types

-- ── 1. Add user_kind column (idempotent) ────────────────────────────────────

IF COL_LENGTH(N'[confserv].[confserv_external_user]', N'user_kind') IS NULL
    ALTER TABLE [confserv].[confserv_external_user]
        ADD [user_kind] NVARCHAR(20) NOT NULL CONSTRAINT [DF_ceu_user_kind] DEFAULT (N'staff_owner');
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.check_constraints
    WHERE name = N'CK_ceu_user_kind'
      AND parent_object_id = OBJECT_ID(N'[confserv].[confserv_external_user]', N'U')
)
    ALTER TABLE [confserv].[confserv_external_user]
        ADD CONSTRAINT [CK_ceu_user_kind] CHECK ([user_kind] IN (N'staff_owner', N'client_contact'));
GO

-- Backfill existing rows
UPDATE [confserv].[confserv_external_user]
SET [user_kind] = N'staff_owner'
WHERE [user_kind] IS NULL OR [user_kind] = N'';
GO

-- Index for user_kind queries
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_ceu_user_kind'
      AND object_id = OBJECT_ID(N'[confserv].[confserv_external_user]', N'U')
)
    CREATE NONCLUSTERED INDEX [IX_ceu_user_kind]
        ON [confserv].[confserv_external_user] ([user_kind], [approval_status]);
GO

-- ── 2. Seed client notification type_keys (in_app channel) ──────────────────

MERGE [confserv].[confserv_notification_type] AS t
USING (VALUES
    (N'client_pending_review', N'Client pending review',
     N'A client contact from Delphi booking needs portal approval.',
     N'New client contact pending review',
     N'{email} was added as a client contact; review in Clients.',
     N'info', 200, 1, N'in_app'),
    (N'client_email_missing', N'Client email missing',
     N'Delphi booking contact has no email on file.',
     N'Client contact has no email',
     N'Booking contact for ''{booking_name}'' has no email on file.',
     N'warning', 210, 1, N'in_app')
) AS s (type_key, label, description, title_template, message_template,
        default_severity, sort_order, is_enabled, channel)
ON t.type_key = s.type_key
WHEN NOT MATCHED THEN
    INSERT (type_key, label, description, title_template, message_template,
            default_severity, sort_order, is_enabled, channel)
    VALUES (s.type_key, s.label, s.description, s.title_template, s.message_template,
            s.default_severity, s.sort_order, s.is_enabled, s.channel);
GO
