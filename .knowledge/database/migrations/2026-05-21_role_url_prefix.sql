-- Add url_prefix to cs_portal_role for role-based URL routing

IF COL_LENGTH(N'[confserv].[cs_portal_role]', N'url_prefix') IS NULL
BEGIN
    ALTER TABLE [confserv].[cs_portal_role]
        ADD url_prefix NVARCHAR(30) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;
END
GO

UPDATE [confserv].[cs_portal_role] SET url_prefix = N'admin' WHERE name = N'admin' AND url_prefix IS NULL;
UPDATE [confserv].[cs_portal_role] SET url_prefix = N'user' WHERE name = N'user' AND url_prefix IS NULL;
UPDATE [confserv].[cs_portal_role] SET url_prefix = N'cs' WHERE name = N'cs person' AND url_prefix IS NULL;
UPDATE [confserv].[cs_portal_role] SET url_prefix = N'confserv-admin' WHERE name = N'ConfServ Admin' AND url_prefix IS NULL;
GO

-- Back-fill any remaining roles that have no prefix (use slugified name)
UPDATE [confserv].[cs_portal_role]
SET url_prefix = LOWER(REPLACE(REPLACE(name, N' ', N'-'), N'_', N'-'))
WHERE url_prefix IS NULL;
GO

ALTER TABLE [confserv].[cs_portal_role]
    ALTER COLUMN url_prefix NVARCHAR(30) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'UQ_cpr_url_prefix'
      AND object_id = OBJECT_ID(N'[confserv].[cs_portal_role]', N'U')
)
CREATE UNIQUE INDEX [UQ_cpr_url_prefix]
    ON [confserv].[cs_portal_role]([url_prefix]);
GO
