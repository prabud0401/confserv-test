-- T5 Phase 2 — extraction approval + event mapping columns (idempotent)
-- Apply on dev and prod after base extraction tables exist.
-- Backend: conference_services/booking_mirror/management/commands/apply_confserv_extraction_ddl.py

-- confserv_extraction_result: per-item approve/reject + drag-drop targets
IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID(N'[confserv].[confserv_extraction_result]')
      AND name = N'approved_at'
)
    ALTER TABLE [confserv].[confserv_extraction_result]
        ADD [approved_at] DATETIME2(7) NULL;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID(N'[confserv].[confserv_extraction_result]')
      AND name = N'approved_by'
)
    ALTER TABLE [confserv].[confserv_extraction_result]
        ADD [approved_by] NVARCHAR(200) NULL;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID(N'[confserv].[confserv_extraction_result]')
      AND name = N'rejected_at'
)
    ALTER TABLE [confserv].[confserv_extraction_result]
        ADD [rejected_at] DATETIME2(7) NULL;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID(N'[confserv].[confserv_extraction_result]')
      AND name = N'rejected_reason'
)
    ALTER TABLE [confserv].[confserv_extraction_result]
        ADD [rejected_reason] NVARCHAR(500) NULL;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID(N'[confserv].[confserv_extraction_result]')
      AND name = N'target_event_id'
)
    ALTER TABLE [confserv].[confserv_extraction_result]
        ADD [target_event_id] BIGINT NULL;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID(N'[confserv].[confserv_extraction_result]')
      AND name = N'target_beo_section'
)
    ALTER TABLE [confserv].[confserv_extraction_result]
        ADD [target_beo_section] NVARCHAR(255) NULL;
GO

-- confserv_extraction_job: event mapping metadata + source text for three-panel UI
IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID(N'[confserv].[confserv_extraction_job]')
      AND name = N'extraction_mode'
)
    ALTER TABLE [confserv].[confserv_extraction_job]
        ADD [extraction_mode] NVARCHAR(20) NOT NULL
        CONSTRAINT [DF_extjob_mode] DEFAULT (N'document');
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID(N'[confserv].[confserv_extraction_job]')
      AND name = N'events_mapped'
)
    ALTER TABLE [confserv].[confserv_extraction_job]
        ADD [events_mapped] INT NULL;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID(N'[confserv].[confserv_extraction_job]')
      AND name = N'events_total'
)
    ALTER TABLE [confserv].[confserv_extraction_job]
        ADD [events_total] INT NULL;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID(N'[confserv].[confserv_extraction_job]')
      AND name = N'event_gap_details'
)
    ALTER TABLE [confserv].[confserv_extraction_job]
        ADD [event_gap_details] NVARCHAR(MAX) NULL;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID(N'[confserv].[confserv_extraction_job]')
      AND name = N'source_document_text'
)
    ALTER TABLE [confserv].[confserv_extraction_job]
        ADD [source_document_text] NVARCHAR(MAX) NULL;
GO
