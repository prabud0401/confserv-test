-- Property catalog portal config: section order + visibility flags (idempotent)
-- Apply via: python manage.py apply_confserv_property_catalog_portal_config_ddl

IF OBJECT_ID(N'[confserv].[property_catalog_section_config]', N'U') IS NULL
CREATE TABLE [confserv].[property_catalog_section_config] (
    id                  BIGINT NOT NULL IDENTITY(1,1),
    mirror_property_id  BIGINT NOT NULL,
    section_name        NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    section_key         NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    sort_order          INT NOT NULL,
    section_tier        NVARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    show_external       BIT NOT NULL CONSTRAINT [DF_pcsc_show_ext] DEFAULT ((1)),
    show_internal       BIT NOT NULL CONSTRAINT [DF_pcsc_show_int] DEFAULT ((1)),
    disabled            BIT NOT NULL CONSTRAINT [DF_pcsc_disabled] DEFAULT ((0)),
    updated_at          DATETIME2(7) NOT NULL CONSTRAINT [DF_pcsc_updated] DEFAULT (SYSUTCDATETIME()),
    updated_by_user_id  BIGINT NULL,
    CONSTRAINT [PK_property_catalog_section_config] PRIMARY KEY CLUSTERED (id),
    CONSTRAINT [FK_pcsc_property] FOREIGN KEY ([mirror_property_id])
        REFERENCES [confserv].[confserv_property] ([id]),
    CONSTRAINT [UQ_pcsc_property_section_key] UNIQUE ([mirror_property_id], [section_key])
);

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_pcsc_property_sort' AND object_id = OBJECT_ID(N'[confserv].[property_catalog_section_config]')
)
CREATE INDEX [IX_pcsc_property_sort]
    ON [confserv].[property_catalog_section_config] ([mirror_property_id], [sort_order]);

IF OBJECT_ID(N'[confserv].[property_catalog_item_config]', N'U') IS NULL
CREATE TABLE [confserv].[property_catalog_item_config] (
    id                  BIGINT NOT NULL IDENTITY(1,1),
    property_item_id    BIGINT NOT NULL,
    show_external       BIT NOT NULL CONSTRAINT [DF_pcic_show_ext] DEFAULT ((1)),
    show_internal       BIT NOT NULL CONSTRAINT [DF_pcic_show_int] DEFAULT ((1)),
    disabled            BIT NOT NULL CONSTRAINT [DF_pcic_disabled] DEFAULT ((0)),
    updated_at          DATETIME2(7) NOT NULL CONSTRAINT [DF_pcic_updated] DEFAULT (SYSUTCDATETIME()),
    updated_by_user_id  BIGINT NULL,
    CONSTRAINT [PK_property_catalog_item_config] PRIMARY KEY CLUSTERED (id),
    CONSTRAINT [FK_pcic_item] FOREIGN KEY ([property_item_id])
        REFERENCES [confserv].[booking_mirror_property_item] ([id]),
    CONSTRAINT [UQ_pcic_item] UNIQUE ([property_item_id])
);
