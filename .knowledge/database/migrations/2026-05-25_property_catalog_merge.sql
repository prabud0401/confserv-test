-- Property catalog merge groups + history (idempotent)
-- Apply via: python manage.py apply_confserv_property_catalog_merge_ddl
-- Shipped: 2026-05-25 (dev + prod)

IF OBJECT_ID(N'[confserv].[confserv_property_catalog_merge_group]', N'U') IS NULL
CREATE TABLE [confserv].[confserv_property_catalog_merge_group] (
    id                  BIGINT NOT NULL IDENTITY(1,1),
    mirror_property_id  BIGINT NOT NULL,
    section_name        NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    canonical_item_id   BIGINT NOT NULL,
    created_by_user_id  BIGINT NULL,
    created_at          DATETIME2(7) NOT NULL CONSTRAINT [DF_pcmg_created] DEFAULT (SYSUTCDATETIME()),
    updated_at          DATETIME2(7) NOT NULL CONSTRAINT [DF_pcmg_updated] DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT [PK_confserv_property_catalog_merge_group] PRIMARY KEY CLUSTERED (id),
    CONSTRAINT [FK_pcmg_property] FOREIGN KEY ([mirror_property_id]) REFERENCES [confserv].[confserv_property]([id])
);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_pcmg_property_section' AND object_id = OBJECT_ID(N'[confserv].[confserv_property_catalog_merge_group]')
)
CREATE INDEX [IX_pcmg_property_section]
    ON [confserv].[confserv_property_catalog_merge_group] ([mirror_property_id], [section_name]);

IF OBJECT_ID(N'[confserv].[confserv_property_catalog_merge_member]', N'U') IS NULL
CREATE TABLE [confserv].[confserv_property_catalog_merge_member] (
    id                  BIGINT NOT NULL IDENTITY(1,1),
    merge_group_id      BIGINT NOT NULL,
    property_item_id    BIGINT NOT NULL,
    is_canonical        BIT NOT NULL CONSTRAINT [DF_pcmm_canonical] DEFAULT ((0)),
    CONSTRAINT [PK_confserv_property_catalog_merge_member] PRIMARY KEY CLUSTERED (id),
    CONSTRAINT [FK_pcmm_group] FOREIGN KEY ([merge_group_id])
        REFERENCES [confserv].[confserv_property_catalog_merge_group]([id]) ON DELETE CASCADE,
    CONSTRAINT [UQ_pcmm_item] UNIQUE ([property_item_id])
);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_pcmm_group' AND object_id = OBJECT_ID(N'[confserv].[confserv_property_catalog_merge_member]')
)
CREATE INDEX [IX_pcmm_group]
    ON [confserv].[confserv_property_catalog_merge_member] ([merge_group_id]);

IF OBJECT_ID(N'[confserv].[confserv_property_catalog_merge_history]', N'U') IS NULL
CREATE TABLE [confserv].[confserv_property_catalog_merge_history] (
    id                  BIGINT NOT NULL IDENTITY(1,1),
    mirror_property_id  BIGINT NOT NULL,
    merge_group_id      BIGINT NULL,
    action              NVARCHAR(32) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    section_name        NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    canonical_item_id   BIGINT NOT NULL,
    member_item_ids     NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    actor_user_id       BIGINT NULL,
    actor_display_name  NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    created_at          DATETIME2(7) NOT NULL CONSTRAINT [DF_pcmh_created] DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT [PK_confserv_property_catalog_merge_history] PRIMARY KEY CLUSTERED (id)
);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_pcmh_property_created' AND object_id = OBJECT_ID(N'[confserv_property_catalog_merge_history]')
)
CREATE INDEX [IX_pcmh_property_created]
    ON [confserv].[confserv_property_catalog_merge_history] ([mirror_property_id], [created_at] DESC);
