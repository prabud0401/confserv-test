-- Phase 1: External Delphi users, booking/job assignee FKs, notifications
-- Idempotent — safe on dev + prod. Run before Phase 2 pull logic.

-- ── External user directory (Delphi owners / planners) ─────────────────
IF OBJECT_ID(N'[confserv].[confserv_external_user]', N'U') IS NULL
BEGIN
    CREATE TABLE [confserv].[confserv_external_user] (
        external_user_id INT NOT NULL IDENTITY(1,1),
        email NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
        display_name NVARCHAR(300) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
        first_name NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
        last_name NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
        salesforce_user_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
        approval_status NVARCHAR(20) NOT NULL
            CONSTRAINT [DF_ceu_approval] DEFAULT (N'pending'),
        portal_user_access_id INT NULL,
        source NVARCHAR(20) NOT NULL CONSTRAINT [DF_ceu_source] DEFAULT (N'delphi_pull'),
        last_seen_at DATETIME2(7) NOT NULL CONSTRAINT [DF_ceu_last_seen] DEFAULT (SYSUTCDATETIME()),
        created_at DATETIME2(7) NOT NULL CONSTRAINT [DF_ceu_created] DEFAULT (SYSUTCDATETIME()),
        updated_at DATETIME2(7) NOT NULL CONSTRAINT [DF_ceu_updated] DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT [PK_confserv_external_user] PRIMARY KEY CLUSTERED (external_user_id),
        CONSTRAINT [CK_ceu_approval] CHECK (approval_status IN (N'pending', N'approved', N'rejected')),
        CONSTRAINT [CK_ceu_source] CHECK (source IN (N'delphi_pull', N'manual')),
        CONSTRAINT [FK_ceu_portal_access] FOREIGN KEY (portal_user_access_id)
            REFERENCES [confserv].[cs_portal_user_access]([portal_user_access_id])
    );
    CREATE UNIQUE INDEX [UQ_ceu_email]
        ON [confserv].[confserv_external_user]([email])
        WHERE [email] IS NOT NULL;
    CREATE INDEX [IX_ceu_approval] ON [confserv].[confserv_external_user]([approval_status]);
END
GO

-- ── Booking mirror: Delphi owner email + FK ─────────────────────────────
IF COL_LENGTH('[confserv].[booking_mirror_booking]', 'owning_user_email') IS NULL
    ALTER TABLE [confserv].[booking_mirror_booking]
    ADD owning_user_email NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;
GO

IF COL_LENGTH('[confserv].[booking_mirror_booking]', 'owning_external_user_id') IS NULL
    ALTER TABLE [confserv].[booking_mirror_booking]
    ADD owning_external_user_id INT NULL
        CONSTRAINT [FK_bmb_owning_ext_user] FOREIGN KEY ([owning_external_user_id])
        REFERENCES [confserv].[confserv_external_user]([external_user_id]);
GO

-- ── Booking job: CS assignee FK ─────────────────────────────────────────
IF COL_LENGTH('[confserv].[confserv_booking_job]', 'assigned_external_user_id') IS NULL
    ALTER TABLE [confserv].[confserv_booking_job]
    ADD assigned_external_user_id INT NULL
        CONSTRAINT [FK_cbj_assigned_ext_user] FOREIGN KEY ([assigned_external_user_id])
        REFERENCES [confserv].[confserv_external_user]([external_user_id]);
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_cbj_assigned_ext_user'
      AND object_id = OBJECT_ID(N'[confserv].[confserv_booking_job]', N'U')
)
    CREATE INDEX [IX_cbj_assigned_ext_user]
        ON [confserv].[confserv_booking_job]([assigned_external_user_id]);
GO

-- ── Notifications (property-scoped inbox) ───────────────────────────────
IF OBJECT_ID(N'[confserv].[confserv_notification]', N'U') IS NULL
BEGIN
    CREATE TABLE [confserv].[confserv_notification] (
        notification_id BIGINT NOT NULL IDENTITY(1,1),
        property_id BIGINT NULL,
        mirror_booking_id BIGINT NULL,
        external_user_id INT NULL,
        notification_type NVARCHAR(40) NOT NULL,
        severity NVARCHAR(10) NOT NULL CONSTRAINT [DF_cn_severity] DEFAULT (N'warning'),
        title NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
        message NVARCHAR(1000) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
        status NVARCHAR(20) NOT NULL CONSTRAINT [DF_cn_status] DEFAULT (N'open'),
        resolved_at DATETIME2(7) NULL,
        resolved_by_email NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
        created_at DATETIME2(7) NOT NULL CONSTRAINT [DF_cn_created] DEFAULT (SYSUTCDATETIME()),
        updated_at DATETIME2(7) NOT NULL CONSTRAINT [DF_cn_updated] DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT [PK_confserv_notification] PRIMARY KEY CLUSTERED (notification_id),
        CONSTRAINT [CK_cn_status] CHECK (status IN (N'open', N'resolved', N'dismissed')),
        CONSTRAINT [CK_cn_severity] CHECK (severity IN (N'info', N'warning', N'error')),
        CONSTRAINT [FK_cn_property] FOREIGN KEY (property_id)
            REFERENCES [confserv].[confserv_property]([id]),
        CONSTRAINT [FK_cn_booking] FOREIGN KEY (mirror_booking_id)
            REFERENCES [confserv].[booking_mirror_booking]([id]),
        CONSTRAINT [FK_cn_ext_user] FOREIGN KEY (external_user_id)
            REFERENCES [confserv].[confserv_external_user]([external_user_id])
    );
    CREATE INDEX [IX_cn_property_status] ON [confserv].[confserv_notification]([property_id], [status]);
    CREATE INDEX [IX_cn_created] ON [confserv].[confserv_notification]([created_at] DESC);
END
GO
