-- Notification type catalogue (editable titles/messages) + portal permission seeds

IF OBJECT_ID(N'[confserv].[confserv_notification_type]', N'U') IS NULL
BEGIN
    CREATE TABLE [confserv].[confserv_notification_type] (
        notification_type_id INT NOT NULL IDENTITY(1,1),
        type_key NVARCHAR(40) NOT NULL,
        label NVARCHAR(80) NOT NULL,
        description NVARCHAR(300) NULL,
        title_template NVARCHAR(200) NOT NULL,
        message_template NVARCHAR(1000) NULL,
        default_severity NVARCHAR(10) NOT NULL CONSTRAINT [DF_cnt_severity] DEFAULT (N'warning'),
        is_enabled BIT NOT NULL CONSTRAINT [DF_cnt_enabled] DEFAULT (1),
        sort_order INT NOT NULL CONSTRAINT [DF_cnt_sort] DEFAULT (0),
        created_at DATETIME2(7) NOT NULL CONSTRAINT [DF_cnt_created] DEFAULT (SYSUTCDATETIME()),
        updated_at DATETIME2(7) NOT NULL CONSTRAINT [DF_cnt_updated] DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT [PK_confserv_notification_type] PRIMARY KEY CLUSTERED (notification_type_id),
        CONSTRAINT [UQ_cnt_type_key] UNIQUE (type_key),
        CONSTRAINT [CK_cnt_severity] CHECK (default_severity IN (N'info', N'warning', N'error'))
    );
END
GO

-- Default notification types (idempotent)
MERGE [confserv].[confserv_notification_type] AS t
USING (VALUES
    (N'booking_pulled', N'New booking', N'Fired when a booking is first inserted from Delphi.',
        N'New booking from Delphi', N'{booking_name}', N'info', 10, 1),
    (N'user_pending_review', N'Pending user', N'Delphi owner email needs portal approval.',
        N'New Delphi user pending review', N'{email} was added from Delphi; review in Settings → User approvals.', N'info', 20, 1),
    (N'owner_email_missing', N'Owner email missing', N'Delphi owner has no email on file.',
        N'Booking owner has no email', N'Delphi owner ''{display_name}'' has no email; assign manually in CS bookings.', N'warning', 30, 1),
    (N'delphi_pull_failed', N'Delphi pull failed', N'Sync from Delphi failed.',
        N'Delphi booking pull failed', N'{error_message}', N'error', 40, 1),
    (N'delphi_pull_ok', N'Delphi pull complete', N'Sync finished successfully.',
        N'Delphi pull complete', N'{summary}', N'info', 50, 1),
    (N'assign_failed', N'Assign failed', N'Could not assign booking to user.',
        N'Assign failed', N'{error_message}', N'error', 60, 1),
    (N'general', N'General', N'Manual or system general alert.',
        N'Notification', N'{message}', N'warning', 99, 1)
) AS s (type_key, label, description, title_template, message_template, default_severity, sort_order, is_enabled)
ON t.type_key = s.type_key
WHEN NOT MATCHED THEN
    INSERT (type_key, label, description, title_template, message_template, default_severity, sort_order, is_enabled)
    VALUES (s.type_key, s.label, s.description, s.title_template, s.message_template, s.default_severity, s.sort_order, s.is_enabled);
GO

-- Portal permissions (insert if missing)
DECLARE @perms TABLE (k NVARCHAR(80), lbl NVARCHAR(120), descr NVARCHAR(300), cat NVARCHAR(40), ord INT);
INSERT @perms VALUES
    (N'cs.notifications.view', N'View notifications', N'See bell inbox and open alerts', N'Notifications', 80),
    (N'cs.notifications.act', N'Act on notifications', N'Resolve, dismiss, and create manual alerts', N'Notifications', 81),
    (N'manage.notifications', N'Notification settings', N'Edit notification types, titles, and message templates', N'Notifications', 170);

INSERT INTO [confserv].[cs_portal_permission] ([key], label, description, category, sort_order)
SELECT p.k, p.lbl, p.descr, p.cat, p.ord
FROM @perms p
WHERE NOT EXISTS (SELECT 1 FROM [confserv].[cs_portal_permission] x WHERE x.[key] = p.k);
GO
