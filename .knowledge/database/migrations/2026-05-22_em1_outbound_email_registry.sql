-- EM-1: Extend confserv_notification_type for outbound email templates
-- Adds email columns + seeds 4 outbound email type_key rows
-- Backfills existing rows to channel = 'in_app'

-- ── 1. Add columns (idempotent) ─────────────────────────────────────────────

IF COL_LENGTH(N'[confserv].[confserv_notification_type]', N'channel') IS NULL
    ALTER TABLE [confserv].[confserv_notification_type]
        ADD [channel] NVARCHAR(10) NOT NULL CONSTRAINT [DF_cnt_channel] DEFAULT (N'in_app');
GO

IF COL_LENGTH(N'[confserv].[confserv_notification_type]', N'subject_template') IS NULL
    ALTER TABLE [confserv].[confserv_notification_type]
        ADD [subject_template] NVARCHAR(500) NULL;
GO

IF COL_LENGTH(N'[confserv].[confserv_notification_type]', N'body_html_template') IS NULL
    ALTER TABLE [confserv].[confserv_notification_type]
        ADD [body_html_template] NVARCHAR(MAX) NULL;
GO

IF COL_LENGTH(N'[confserv].[confserv_notification_type]', N'body_text_template') IS NULL
    ALTER TABLE [confserv].[confserv_notification_type]
        ADD [body_text_template] NVARCHAR(MAX) NULL;
GO

IF COL_LENGTH(N'[confserv].[confserv_notification_type]', N'reply_to') IS NULL
    ALTER TABLE [confserv].[confserv_notification_type]
        ADD [reply_to] NVARCHAR(320) NULL;
GO

IF COL_LENGTH(N'[confserv].[confserv_notification_type]', N'requires_session_link') IS NULL
    ALTER TABLE [confserv].[confserv_notification_type]
        ADD [requires_session_link] BIT NOT NULL CONSTRAINT [DF_cnt_req_link] DEFAULT (0);
GO

IF COL_LENGTH(N'[confserv].[confserv_notification_type]', N'requires_otp') IS NULL
    ALTER TABLE [confserv].[confserv_notification_type]
        ADD [requires_otp] BIT NOT NULL CONSTRAINT [DF_cnt_req_otp] DEFAULT (0);
GO

-- Check constraint on channel values
IF NOT EXISTS (
    SELECT 1 FROM sys.check_constraints
    WHERE name = N'CK_cnt_channel'
      AND parent_object_id = OBJECT_ID(N'[confserv].[confserv_notification_type]', N'U')
)
    ALTER TABLE [confserv].[confserv_notification_type]
        ADD CONSTRAINT [CK_cnt_channel] CHECK ([channel] IN (N'in_app', N'email', N'both'));
GO

-- ── 2. Backfill existing rows ───────────────────────────────────────────────

UPDATE [confserv].[confserv_notification_type]
SET [channel] = N'in_app'
WHERE [channel] IS NULL OR [channel] = N'';
GO

-- ── 3. Seed outbound email type_key rows ────────────────────────────────────

MERGE [confserv].[confserv_notification_type] AS t
USING (VALUES
    (N'email_initiate_client',
     N'Client portal invitation',
     N'Sent when staff initiates a booking job — portal link email to client contact.',
     N'[{property_name}] Event requirements portal — {booking_name}',
     NULL,
     N'info', 100, 1,
     N'email',
     N'[{property_name}] Event requirements portal — {booking_name}',
     NULL, NULL, NULL, 1, 0),

    (N'email_welcome_staff',
     N'Staff welcome',
     N'Sent when a new SSO staff user is created in User Access.',
     N'Welcome to ConfServ',
     NULL,
     N'info', 110, 1,
     N'email',
     N'Welcome to ConfServ — {property_name}',
     NULL, NULL, NULL, 0, 0),

    (N'email_welcome_external_owner',
     N'External owner welcome',
     N'Sent when a Delphi owner is approved in User approvals.',
     N'Your ConfServ access is approved',
     NULL,
     N'info', 120, 1,
     N'email',
     N'Your ConfServ access has been approved — {property_name}',
     NULL, NULL, NULL, 0, 0),

    (N'email_welcome_client_contact',
     N'Client contact welcome',
     N'Sent when a client contact is approved.',
     N'Your ConfServ access is approved',
     NULL,
     N'info', 130, 1,
     N'email',
     N'Your event portal access — {property_name}',
     NULL, NULL, NULL, 0, 0)
) AS s (
    type_key, label, description, title_template, message_template,
    default_severity, sort_order, is_enabled,
    channel, subject_template,
    body_html_template, body_text_template, reply_to, requires_session_link, requires_otp
)
ON t.type_key = s.type_key
WHEN NOT MATCHED THEN
    INSERT (type_key, label, description, title_template, message_template,
            default_severity, sort_order, is_enabled,
            channel, subject_template,
            body_html_template, body_text_template, reply_to, requires_session_link, requires_otp)
    VALUES (s.type_key, s.label, s.description, s.title_template, s.message_template,
            s.default_severity, s.sort_order, s.is_enabled,
            s.channel, s.subject_template,
            s.body_html_template, s.body_text_template, s.reply_to, s.requires_session_link, s.requires_otp);
GO
