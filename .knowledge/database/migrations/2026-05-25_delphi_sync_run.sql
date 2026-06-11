-- T10 Phase 2: Persist Delphi sync pull runs (operation, params, result, user, timestamps)
-- Idempotent — safe on dev + prod.

IF OBJECT_ID(N'[confserv].[confserv_delphi_sync_run]', N'U') IS NULL
BEGIN
    CREATE TABLE [confserv].[confserv_delphi_sync_run] (
        sync_run_id BIGINT NOT NULL IDENTITY(1,1),
        operation_key NVARCHAR(40) NOT NULL,
        property_id BIGINT NULL,
        params_json NVARCHAR(MAX) NULL,
        result_json NVARCHAR(MAX) NULL,
        status NVARCHAR(20) NOT NULL
            CONSTRAINT [DF_cdsr_status] DEFAULT (N'success'),
        error_message NVARCHAR(1000) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
        started_at DATETIME2(7) NOT NULL CONSTRAINT [DF_cdsr_started] DEFAULT (SYSUTCDATETIME()),
        finished_at DATETIME2(7) NULL,
        user_id BIGINT NULL,
        triggered_by_email NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
        CONSTRAINT [PK_confserv_delphi_sync_run] PRIMARY KEY CLUSTERED (sync_run_id),
        CONSTRAINT [CK_cdsr_status] CHECK (status IN (N'running', N'success', N'failed')),
        CONSTRAINT [CK_cdsr_operation] CHECK (operation_key IN (
            N'sync-workbook', N'pull-templates', N'sync-today', N'sync-legacy'
        )),
        CONSTRAINT [FK_cdsr_property] FOREIGN KEY (property_id)
            REFERENCES [confserv].[confserv_property]([id]),
        CONSTRAINT [FK_cdsr_user] FOREIGN KEY (user_id)
            REFERENCES [confserv].[users]([id])
    );
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_cdsr_operation_property_finished'
      AND object_id = OBJECT_ID(N'[confserv].[confserv_delphi_sync_run]', N'U')
)
    CREATE INDEX [IX_cdsr_operation_property_finished]
        ON [confserv].[confserv_delphi_sync_run]([operation_key], [property_id], [finished_at] DESC);
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_cdsr_started'
      AND object_id = OBJECT_ID(N'[confserv].[confserv_delphi_sync_run]', N'U')
)
    CREATE INDEX [IX_cdsr_started]
        ON [confserv].[confserv_delphi_sync_run]([started_at] DESC);
GO
