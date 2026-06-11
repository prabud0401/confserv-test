-- Link applied line items back to confserv_extraction_result (History source panel)
-- Idempotent — safe on dev and prod.

IF COL_LENGTH(N'confserv.booking_mirror_event_item', N'extraction_result_id') IS NULL
    ALTER TABLE [confserv].[booking_mirror_event_item]
        ADD [extraction_result_id] BIGINT NULL;
GO
