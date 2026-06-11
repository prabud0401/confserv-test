-- ConfServ portal + auth DDL in schema [confserv]; dbo RLM catalogue table snapshot at end of file.

-- Matches slim backend unmanaged tables (`user.models`, `user.portal_access`) + dbo `rlm_delphi_field_mapping`

-- mirror of Django `rlm_extraction.models.DelphiFieldMapping` (`manage.py migrate` is authoritative).

-- Dbo tables (sessions, JWT, other Django apps…) come from `manage.py migrate` against the same DB.

--

-- Idempotent: each CREATE TABLE runs only when the table does not exist (`OBJECT_ID`).

SET ANSI_NULLS ON;

SET QUOTED_IDENTIFIER ON;

GO



IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = N'confserv')

    EXEC(N'CREATE SCHEMA [confserv]');

GO



-- ── django.contrib.contenttypes ────────────────────────────────────────────



IF OBJECT_ID(N'[confserv].[django_content_type]', N'U') IS NULL

CREATE TABLE [confserv].[django_content_type] (

    id INT NOT NULL IDENTITY(1,1),

    app_label NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    model NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    CONSTRAINT [PK_confserv_django_content_type] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [UQ_confserv_django_content_type_app_model] UNIQUE (app_label, model)

);

GO



-- ── django.contrib.auth (not the custom user row; that is confserv.users) ─



IF OBJECT_ID(N'[confserv].[auth_group]', N'U') IS NULL

CREATE TABLE [confserv].[auth_group] (

    id INT NOT NULL IDENTITY(1,1),

    name NVARCHAR(150) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    CONSTRAINT [PK_confserv_auth_group] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [UQ_confserv_auth_group_name] UNIQUE (name)

);

GO



IF OBJECT_ID(N'[confserv].[auth_permission]', N'U') IS NULL

CREATE TABLE [confserv].[auth_permission] (

    id INT NOT NULL IDENTITY(1,1),

    name NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    content_type_id INT NOT NULL,

    codename NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    CONSTRAINT [PK_confserv_auth_permission] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [FK_confserv_auth_permission_content_type] FOREIGN KEY ([content_type_id])

        REFERENCES [confserv].[django_content_type] ([id]),

    CONSTRAINT [UQ_confserv_auth_permission_codename_content_type] UNIQUE ([content_type_id], [codename])

);

GO



IF OBJECT_ID(N'[confserv].[auth_group_permissions]', N'U') IS NULL

CREATE TABLE [confserv].[auth_group_permissions] (

    id BIGINT NOT NULL IDENTITY(1,1),

    group_id INT NOT NULL,

    permission_id INT NOT NULL,

    CONSTRAINT [PK_confserv_auth_group_permissions] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [FK_confserv_agp_group] FOREIGN KEY ([group_id]) REFERENCES [confserv].[auth_group]([id]),

    CONSTRAINT [FK_confserv_agp_permission] FOREIGN KEY ([permission_id]) REFERENCES [confserv].[auth_permission]([id]),

    CONSTRAINT [UQ_confserv_agp_pair] UNIQUE ([group_id], [permission_id])

);

GO



-- ── Property directory (regions / properties for access scoping) ─────────────



IF OBJECT_ID(N'[confserv].[cs_region]', N'U') IS NULL

CREATE TABLE [confserv].[cs_region] (

    region_id INT NOT NULL IDENTITY(1,1),

    region_code NVARCHAR(50) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    region_name NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    region_description NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    leadership_label NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    sort_order INT NOT NULL CONSTRAINT [DF_cs_region_sort] DEFAULT ((0)),

    is_active BIT NOT NULL CONSTRAINT [DF_cs_region_active] DEFAULT ((1)),

    created_at DATETIME2(7) NULL CONSTRAINT [DF_cs_region_created] DEFAULT (SYSUTCDATETIME()),

    updated_at DATETIME2(7) NULL CONSTRAINT [DF_cs_region_updated] DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT [PK_confserv_cs_region] PRIMARY KEY CLUSTERED (region_id)

);

GO



-- Unified portal + booking-mirror property row (replaces legacy ``cs_property`` + ``booking_mirror_property``).
-- ``salesforce_id`` NULL allows portal‑only seeded rows; mirror upserts populate it. ``region_id`` FK = internal catalogue;
-- column ``region`` (NVARCHAR) = Salesforce/display region label — both retained.

IF OBJECT_ID(N'[confserv].[confserv_property]', N'U') IS NULL

CREATE TABLE [confserv].[confserv_property] (

    id BIGINT NOT NULL IDENTITY(1,1),

    salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    region_id INT NULL,

    property_name NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    property_address VARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    property_contact NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    property_timezone NVARCHAR(50) COLLATE SQL_Latin1_General_CP1_CI_AS NULL CONSTRAINT [DF_confserv_property_tz] DEFAULT (N'America/New_York'),

    is_active BIT NOT NULL CONSTRAINT [DF_confserv_property_active] DEFAULT ((1)),

    doc_merge_8 NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    doc_merge_10 NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    address_line_1 NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    address_line_2 NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    city NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    postal_code NVARCHAR(50) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    country NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    phone NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    abbreviation NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    property_code NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    brand_name NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    region NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    default_currency NVARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    created_at DATETIME2(7) NOT NULL CONSTRAINT [DF_confserv_property_created] DEFAULT (SYSUTCDATETIME()),

    updated_at DATETIME2(7) NOT NULL CONSTRAINT [DF_confserv_property_updated] DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT [PK_confserv_confserv_property] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [FK_confserv_confserv_property_region] FOREIGN KEY ([region_id]) REFERENCES [confserv].[cs_region]([region_id])

);

GO



IF OBJECT_ID(N'[confserv].[confserv_property]', N'U') IS NOT NULL

IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'UQ_confserv_property_sf_notnull'

      AND object_id = OBJECT_ID(N'[confserv].[confserv_property]', N'U')

)

    CREATE UNIQUE NONCLUSTERED INDEX [UQ_confserv_property_sf_notnull]

        ON [confserv].[confserv_property]([salesforce_id])

        WHERE [salesforce_id] IS NOT NULL;

GO



-- ── Portal RBAC ─────────────────────────────────────────────────────────────



IF OBJECT_ID(N'[confserv].[cs_portal_permission]', N'U') IS NULL

CREATE TABLE [confserv].[cs_portal_permission] (

    permission_id INT NOT NULL IDENTITY(1,1),

    [key] NVARCHAR(50) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    label NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    description NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    category NVARCHAR(50) COLLATE SQL_Latin1_General_CP1_CI_AS NULL CONSTRAINT [DF_cs_portal_perm_cat] DEFAULT (N'General'),

    sort_order INT NOT NULL CONSTRAINT [DF_cs_portal_perm_sort] DEFAULT ((0)),

    CONSTRAINT [PK_confserv_cs_portal_permission] PRIMARY KEY CLUSTERED (permission_id),

    CONSTRAINT [UQ_confserv_cs_portal_permission_key] UNIQUE ([key])

);

GO



IF OBJECT_ID(N'[confserv].[cs_portal_role]', N'U') IS NULL

CREATE TABLE [confserv].[cs_portal_role] (

    portal_role_id INT NOT NULL IDENTITY(1,1),

    name NVARCHAR(50) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    description NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    landing_permission_key NVARCHAR(50) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    url_prefix NVARCHAR(30) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    created_at DATETIME2(7) NOT NULL CONSTRAINT [DF_cs_portal_role_created] DEFAULT (SYSUTCDATETIME()),

    is_system BIT NOT NULL CONSTRAINT [DF_cs_portal_role_system] DEFAULT ((0)),

    CONSTRAINT [PK_confserv_cs_portal_role] PRIMARY KEY CLUSTERED (portal_role_id),

    CONSTRAINT [UQ_confserv_cs_portal_role_name] UNIQUE ([name]),

    CONSTRAINT [UQ_confserv_cs_portal_role_url_prefix] UNIQUE ([url_prefix])

);

GO



IF OBJECT_ID(N'[confserv].[cs_portal_role_permission]', N'U') IS NULL

CREATE TABLE [confserv].[cs_portal_role_permission] (

    id INT NOT NULL IDENTITY(1,1),

    portal_role_id INT NOT NULL,

    permission_id INT NOT NULL,

    CONSTRAINT [PK_confserv_cs_portal_role_permission] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [FK_confserv_cs_prp_permission] FOREIGN KEY ([permission_id]) REFERENCES [confserv].[cs_portal_permission]([permission_id]),

    CONSTRAINT [FK_confserv_cs_prp_role] FOREIGN KEY ([portal_role_id]) REFERENCES [confserv].[cs_portal_role]([portal_role_id]),

    CONSTRAINT [UQ_confserv_cs_prp_pair] UNIQUE ([portal_role_id], [permission_id])

);

GO



-- ── JWT / SSO user row (AUTH_USER_MODEL) ───────────────────────────────────



IF OBJECT_ID(N'[confserv].[temporary_user]', N'U') IS NULL

CREATE TABLE [confserv].[temporary_user] (

    id BIGINT NOT NULL IDENTITY(1,1),

    email NVARCHAR(254) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    password NVARCHAR(128) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    created_at DATETIMEOFFSET(7) NOT NULL CONSTRAINT [DF_tmp_user_created] DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT [PK_confserv_temporary_user] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [UQ_confserv_temporary_user_email] UNIQUE ([email])

);

GO



IF OBJECT_ID(N'[confserv].[users]', N'U') IS NULL

CREATE TABLE [confserv].[users] (

    id BIGINT NOT NULL IDENTITY(1,1),

    password NVARCHAR(128) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    last_login DATETIMEOFFSET(7) NULL,

    is_superuser BIT NOT NULL CONSTRAINT [DF_users_super] DEFAULT ((0)),

    guid CHAR(32) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    email NVARCHAR(150) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    first_name NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    last_name NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    created_at DATETIMEOFFSET(7) NOT NULL CONSTRAINT [DF_users_created] DEFAULT (SYSUTCDATETIME()),

    updated_at DATETIMEOFFSET(7) NOT NULL CONSTRAINT [DF_users_updated] DEFAULT (SYSUTCDATETIME()),

    is_deleted BIT NOT NULL CONSTRAINT [DF_users_deleted] DEFAULT ((0)),

    CONSTRAINT [PK_confserv_users] PRIMARY KEY CLUSTERED ([id]),

    CONSTRAINT [UQ_confserv_users_email] UNIQUE ([email])

);

GO



IF OBJECT_ID(N'[confserv].[users_groups]', N'U') IS NULL

CREATE TABLE [confserv].[users_groups] (

    id BIGINT NOT NULL IDENTITY(1,1),

    users_id BIGINT NOT NULL,

    group_id INT NOT NULL,

    CONSTRAINT [PK_confserv_users_groups] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [FK_confserv_users_groups_users] FOREIGN KEY ([users_id]) REFERENCES [confserv].[users]([id]),

    CONSTRAINT [FK_confserv_users_groups_group] FOREIGN KEY ([group_id]) REFERENCES [confserv].[auth_group]([id]),

    CONSTRAINT [UQ_confserv_users_groups_pair] UNIQUE ([users_id], [group_id])

);

GO



IF OBJECT_ID(N'[confserv].[users_user_permissions]', N'U') IS NULL

CREATE TABLE [confserv].[users_user_permissions] (

    id BIGINT NOT NULL IDENTITY(1,1),

    users_id BIGINT NOT NULL,

    permission_id INT NOT NULL,

    CONSTRAINT [PK_confserv_users_user_permissions] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [FK_confserv_users_user_permissions_users] FOREIGN KEY ([users_id]) REFERENCES [confserv].[users]([id]),

    CONSTRAINT [FK_confserv_users_user_permissions_perm] FOREIGN KEY ([permission_id]) REFERENCES [confserv].[auth_permission]([id]),

    CONSTRAINT [UQ_confserv_users_user_perm_pair] UNIQUE ([users_id], [permission_id])

);

GO



IF OBJECT_ID(N'[confserv].[cs_portal_user_access]', N'U') IS NULL

CREATE TABLE [confserv].[cs_portal_user_access] (

    portal_user_access_id INT NOT NULL IDENTITY(1,1),

    email NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    portal_role_id INT NOT NULL,

    portfolio_wide BIT NOT NULL CONSTRAINT [DF_cs_pua_wide] DEFAULT ((0)),

    is_active BIT NOT NULL CONSTRAINT [DF_cs_pua_active] DEFAULT ((1)),

    created_at DATETIME2(7) NOT NULL CONSTRAINT [DF_cs_pua_created] DEFAULT (SYSUTCDATETIME()),

    updated_at DATETIME2(7) NOT NULL CONSTRAINT [DF_cs_pua_updated] DEFAULT (SYSUTCDATETIME()),

    receive_emails BIT NOT NULL CONSTRAINT [DF_cs_pua_email] DEFAULT ((1)),

    CONSTRAINT [PK_confserv_cs_portal_user_access] PRIMARY KEY CLUSTERED (portal_user_access_id),

    CONSTRAINT [FK_confserv_cs_portal_user_access_role] FOREIGN KEY ([portal_role_id])

        REFERENCES [confserv].[cs_portal_role]([portal_role_id]),

    CONSTRAINT [UQ_confserv_cs_portal_user_access_email] UNIQUE ([email])

);

GO



IF OBJECT_ID(N'[confserv].[cs_portal_user_access_property]', N'U') IS NULL

CREATE TABLE [confserv].[cs_portal_user_access_property] (

    id INT NOT NULL IDENTITY(1,1),

    portal_user_access_id INT NOT NULL,

    property_id BIGINT NOT NULL,

    CONSTRAINT [PK_confserv_cs_portal_user_access_property] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [FK_cs_puap_prop] FOREIGN KEY ([property_id]) REFERENCES [confserv].[confserv_property]([id]),

    CONSTRAINT [FK_cs_puap_ua] FOREIGN KEY ([portal_user_access_id]) REFERENCES [confserv].[cs_portal_user_access]([portal_user_access_id]),

    CONSTRAINT [UQ_confserv_cs_portal_uap_pair] UNIQUE ([portal_user_access_id], [property_id])

);

GO



-- ── External users (Delphi owners) + notification types ─────────────────────

IF OBJECT_ID(N'[confserv].[confserv_external_user]', N'U') IS NULL

CREATE TABLE [confserv].[confserv_external_user] (

    external_user_id INT NOT NULL IDENTITY(1,1),

    email NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    display_name NVARCHAR(300) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    first_name NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    last_name NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    salesforce_user_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    approval_status NVARCHAR(20) NOT NULL CONSTRAINT [DF_ceu_approval] DEFAULT (N'pending'),

    portal_user_access_id INT NULL,

    source NVARCHAR(20) NOT NULL CONSTRAINT [DF_ceu_source] DEFAULT (N'delphi_pull'),

    user_kind NVARCHAR(20) NOT NULL CONSTRAINT [DF_ceu_user_kind] DEFAULT (N'staff_owner'),

    last_seen_at DATETIME2(7) NOT NULL CONSTRAINT [DF_ceu_last_seen] DEFAULT (SYSUTCDATETIME()),

    created_at DATETIME2(7) NOT NULL CONSTRAINT [DF_ceu_created] DEFAULT (SYSUTCDATETIME()),

    updated_at DATETIME2(7) NOT NULL CONSTRAINT [DF_ceu_updated] DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT [PK_confserv_external_user] PRIMARY KEY CLUSTERED (external_user_id),

    CONSTRAINT [CK_ceu_approval] CHECK (approval_status IN (N'pending', N'approved', N'rejected')),

    CONSTRAINT [CK_ceu_source] CHECK (source IN (N'delphi_pull', N'manual')),

    CONSTRAINT [CK_ceu_user_kind] CHECK (user_kind IN (N'staff_owner', N'client_contact')),

    CONSTRAINT [FK_ceu_portal_access] FOREIGN KEY (portal_user_access_id)

        REFERENCES [confserv].[cs_portal_user_access]([portal_user_access_id])

);

GO

CREATE UNIQUE INDEX [UQ_ceu_email]

    ON [confserv].[confserv_external_user]([email])

    WHERE [email] IS NOT NULL;

GO

CREATE INDEX [IX_ceu_approval] ON [confserv].[confserv_external_user]([approval_status]);

GO



IF OBJECT_ID(N'[confserv].[confserv_notification_type]', N'U') IS NULL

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

    channel NVARCHAR(10) NOT NULL CONSTRAINT [DF_cnt_channel] DEFAULT (N'in_app'),

    subject_template NVARCHAR(500) NULL,

    body_html_template NVARCHAR(MAX) NULL,

    body_text_template NVARCHAR(MAX) NULL,

    reply_to NVARCHAR(320) NULL,

    requires_session_link BIT NOT NULL CONSTRAINT [DF_cnt_req_link] DEFAULT (0),

    requires_otp BIT NOT NULL CONSTRAINT [DF_cnt_req_otp] DEFAULT (0),

    created_at DATETIME2(7) NOT NULL CONSTRAINT [DF_cnt_created] DEFAULT (SYSUTCDATETIME()),

    updated_at DATETIME2(7) NOT NULL CONSTRAINT [DF_cnt_updated] DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT [PK_confserv_notification_type] PRIMARY KEY CLUSTERED (notification_type_id),

    CONSTRAINT [UQ_cnt_type_key] UNIQUE (type_key),

    CONSTRAINT [CK_cnt_severity] CHECK (default_severity IN (N'info', N'warning', N'error')),

    CONSTRAINT [CK_cnt_channel] CHECK (channel IN (N'in_app', N'email', N'both'))

);

GO



-- ── dbo: RLM Delphi field catalogue (Django-managed) ────────────────────────

-- Source: backend `rlm_extraction.models.DelphiFieldMapping` (`db_table = rlm_delphi_field_mapping`).

-- Prefer `python manage.py migrate`; this DDL is documentation / emergency greenfield only.

-- Seed from workbook: `python manage.py import_rlm_fields_from_xlsx --file <delphi_ai_field_mapping_highgate.xlsx>`.



IF OBJECT_ID(N'[dbo].[rlm_delphi_field_mapping]', N'U') IS NULL

CREATE TABLE [dbo].[rlm_delphi_field_mapping] (

    id BIGINT NOT NULL IDENTITY(1,1),

    endpoint_name NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    attribute_api_name NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    compound_key NVARCHAR(400) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    label NVARCHAR(300) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    salesforce_type NVARCHAR(50) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL CONSTRAINT [DF_rlm_delphi_sf_type] DEFAULT (N''),

    description_for_ai_mapping NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL CONSTRAINT [DF_rlm_delphi_desc_ai] DEFAULT (N''),

    extractable_from_client_documents BIT NOT NULL CONSTRAINT [DF_rlm_delphi_extractable] DEFAULT ((1)),

    is_active BIT NOT NULL CONSTRAINT [DF_rlm_delphi_is_active] DEFAULT ((1)),

    created_at DATETIME2(7) NOT NULL CONSTRAINT [DF_rlm_delphi_created] DEFAULT (SYSUTCDATETIME()),

    updated_at DATETIME2(7) NOT NULL CONSTRAINT [DF_rlm_delphi_updated] DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT [PK_rlm_delphi_field_mapping] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [UQ_rlm_delphi_field_mapping_compound_key] UNIQUE ([compound_key])

);

GO



-- BOOKING_MIRROR_DDL_START

-- Delphi / Salesforce booking-event mirror. **Base field list:** ``conference_services.booking_mirror/specs/mirrored_field.py``

-- Property dimension rows live in **[confserv].[confserv_property]** (unified portal + mirror columns).

-- **Extended columns** (BEO + Delphi mapping workbook): canonical list in backend

-- ``conference_services/booking_mirror/data/delphi_field_extensions_beo_and_workbook.json``.

-- (run ``python manage.py delphi_describe_mirror`` to compare all Salesforce fields vs mirrored subset).

-- Populated by ``booking_mirror.sync``; not Django migrate.

-- Upgrade note: databases that still have legacy ``booking_mirror_property`` / ``cs_property`` must ETLmerge

-- into ``confserv_property`` before repointing FKs (not scripted here).





IF OBJECT_ID(N'[confserv].[booking_mirror_booking]', N'U') IS NULL

CREATE TABLE [confserv].[booking_mirror_booking] (

    id BIGINT NOT NULL IDENTITY(1,1),

    salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    booking_name NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    mirror_property_id BIGINT NOT NULL,

    nisc_master_acct NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    nisc_billing_method NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    is_tax_exempt BIT NULL,

    revenue_type NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    account_salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    arrival_date DATE NULL,

    departure_date DATE NULL,

    booking_description NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    custom_booking_status_name NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    status_reason_name NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    forecast_roomnights_total DECIMAL(18, 2) NULL,

    forecast_revenue_total DECIMAL(19, 4) NULL,

    guaranteed_max_attendance INT NULL,

    account_name NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    booking_contact_name NVARCHAR(300) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    booking_contact_street NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    booking_contact_city NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    booking_contact_state NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    booking_contact_postal_code NVARCHAR(50) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    booking_contact_country NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    booking_contact_phone NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    booking_contact_email NVARCHAR(254) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    onsite_contact_name NVARCHAR(300) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    onsite_contact_mobile NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    owning_user_name NVARCHAR(300) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    owning_user_email NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    owning_external_user_id INT NULL,

    service_manager_name NVARCHAR(300) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    created_at DATETIME2(7) NOT NULL CONSTRAINT [DF_bm_book_created] DEFAULT (SYSUTCDATETIME()),

    updated_at DATETIME2(7) NOT NULL CONSTRAINT [DF_bm_book_updated] DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT [PK_confserv_booking_mirror_booking] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [UQ_confserv_booking_mirror_booking_sf] UNIQUE ([salesforce_id]),

    CONSTRAINT [FK_bm_book_prop] FOREIGN KEY ([mirror_property_id])

        REFERENCES [confserv].[confserv_property] ([id]),

    CONSTRAINT [FK_bmb_owning_ext_user] FOREIGN KEY ([owning_external_user_id])

        REFERENCES [confserv].[confserv_external_user]([external_user_id])

);

GO



IF OBJECT_ID(N'[confserv].[booking_mirror_booking_event]', N'U') IS NULL

CREATE TABLE [confserv].[booking_mirror_booking_event] (

    id BIGINT NOT NULL IDENTITY(1,1),

    salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    mirror_booking_id BIGINT NOT NULL,

    mirror_property_id BIGINT NOT NULL,

    event_name NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    start_date DATE NOT NULL,

    start_day_of_week NVARCHAR(32) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    start_time_12_hour NVARCHAR(32) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    end_time_12_hour NVARCHAR(64) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    end_date DATE NULL,

    event_status NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    event_status_code NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    custom_event_status_name NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    custom_event_status NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    function_room_name NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    function_room_salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    function_room_setup_name NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    function_room_setup_salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    event_set NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    function_room_rental DECIMAL(18, 2) NULL,

    event_classification_name NVARCHAR(300) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    event_description NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    expected_attendance INT NULL,

    guaranteed_attendance INT NULL,

    forecast_max_attendance INT NULL,

    booked_quantity DECIMAL(18, 4) NULL,

    beo_document_salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    beo_number DECIMAL(18, 2) NULL,

    beo_number_text NVARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    is_beo_revised BIT NULL,

    last_beo_revised_date NVARCHAR(64) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    synced_at DATETIME2(7) NOT NULL CONSTRAINT [DF_bm_ev_synced] DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT [PK_confserv_booking_mirror_booking_event] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [UQ_confserv_booking_mirror_booking_event_sf] UNIQUE ([salesforce_id]),

    CONSTRAINT [FK_bm_ev_booking] FOREIGN KEY ([mirror_booking_id])

        REFERENCES [confserv].[booking_mirror_booking] ([id]),

    CONSTRAINT [FK_bm_ev_prop] FOREIGN KEY ([mirror_property_id])

        REFERENCES [confserv].[confserv_property] ([id])

);

GO



IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_bm_event_start_property'

      AND object_id = OBJECT_ID(N'[confserv].[booking_mirror_booking_event]', N'U')

)

    CREATE NONCLUSTERED INDEX [IX_bm_event_start_property]

        ON [confserv].[booking_mirror_booking_event] ([start_date], [mirror_property_id]);

GO



IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_bm_booking_prop'

      AND object_id = OBJECT_ID(N'[confserv].[booking_mirror_booking]', N'U')

)

    CREATE NONCLUSTERED INDEX [IX_bm_booking_prop] ON [confserv].[booking_mirror_booking] ([mirror_property_id]);

GO



-- Idempotent column adds (existing DBs created before BEO / workbook extension set).

-- Source: `booking_mirror/data/delphi_field_extensions_beo_and_workbook.json`.



IF COL_LENGTH(N'confserv.confserv_property', N'doc_merge_8') IS NULL

    ALTER TABLE [confserv].[confserv_property]

    ADD doc_merge_8 NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.confserv_property', N'doc_merge_10') IS NULL

    ALTER TABLE [confserv].[confserv_property]

    ADD doc_merge_10 NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.confserv_property', N'address_line_1') IS NULL

    ALTER TABLE [confserv].[confserv_property]

    ADD address_line_1 NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.confserv_property', N'address_line_2') IS NULL

    ALTER TABLE [confserv].[confserv_property]

    ADD address_line_2 NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.confserv_property', N'city') IS NULL

    ALTER TABLE [confserv].[confserv_property]

    ADD city NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.confserv_property', N'postal_code') IS NULL

    ALTER TABLE [confserv].[confserv_property]

    ADD postal_code NVARCHAR(50) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.confserv_property', N'country') IS NULL

    ALTER TABLE [confserv].[confserv_property]

    ADD country NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.confserv_property', N'phone') IS NULL

    ALTER TABLE [confserv].[confserv_property]

    ADD phone NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.confserv_property', N'abbreviation') IS NULL

    ALTER TABLE [confserv].[confserv_property]

    ADD abbreviation NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.confserv_property', N'property_code') IS NULL

    ALTER TABLE [confserv].[confserv_property]

    ADD property_code NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.confserv_property', N'brand_name') IS NULL

    ALTER TABLE [confserv].[confserv_property]

    ADD brand_name NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.confserv_property', N'region') IS NULL

    ALTER TABLE [confserv].[confserv_property]

    ADD region NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.confserv_property', N'default_currency') IS NULL

    ALTER TABLE [confserv].[confserv_property]

    ADD default_currency NVARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'nisc_master_acct') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD nisc_master_acct NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'nisc_billing_method') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD nisc_billing_method NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'is_tax_exempt') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD is_tax_exempt BIT NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'revenue_type') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD revenue_type NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'account_salesforce_id') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD account_salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'arrival_date') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD arrival_date DATE NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'departure_date') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD departure_date DATE NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'booking_description') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD booking_description NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'custom_booking_status_name') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD custom_booking_status_name NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'status_reason_name') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD status_reason_name NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'forecast_roomnights_total') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD forecast_roomnights_total DECIMAL(18, 2) NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'forecast_revenue_total') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD forecast_revenue_total DECIMAL(19, 4) NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'guaranteed_max_attendance') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD guaranteed_max_attendance INT NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking_event', N'end_time_12_hour') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking_event]

    ADD end_time_12_hour NVARCHAR(64) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking_event', N'end_date') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking_event]

    ADD end_date DATE NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking_event', N'event_status_code') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking_event]

    ADD event_status_code NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking_event', N'custom_event_status_name') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking_event]

    ADD custom_event_status_name NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking_event', N'custom_event_status') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking_event]

    ADD custom_event_status NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking_event', N'function_room_name') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking_event]

    ADD function_room_name NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking_event', N'function_room_salesforce_id') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking_event]

    ADD function_room_salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking_event', N'function_room_setup_name') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking_event]

    ADD function_room_setup_name NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking_event', N'function_room_setup_salesforce_id') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking_event]

    ADD function_room_setup_salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking_event', N'event_set') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking_event]

    ADD event_set NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking_event', N'function_room_rental') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking_event]

    ADD function_room_rental DECIMAL(18, 2) NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking_event', N'event_classification_name') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking_event]

    ADD event_classification_name NVARCHAR(300) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking_event', N'event_description') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking_event]

    ADD event_description NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking_event', N'forecast_max_attendance') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking_event]

    ADD forecast_max_attendance INT NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking_event', N'booked_quantity') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking_event]

    ADD booked_quantity DECIMAL(18, 4) NULL;

GO



-- BEO header: contact / account / user denormalized traversals on booking.

IF COL_LENGTH(N'confserv.booking_mirror_booking', N'account_name') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD account_name NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'booking_contact_name') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD booking_contact_name NVARCHAR(300) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'booking_contact_street') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD booking_contact_street NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'booking_contact_city') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD booking_contact_city NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'booking_contact_state') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD booking_contact_state NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'booking_contact_postal_code') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD booking_contact_postal_code NVARCHAR(50) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'booking_contact_country') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD booking_contact_country NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'booking_contact_phone') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD booking_contact_phone NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'booking_contact_email') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD booking_contact_email NVARCHAR(254) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'onsite_contact_name') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD onsite_contact_name NVARCHAR(300) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'onsite_contact_mobile') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD onsite_contact_mobile NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'owning_user_name') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD owning_user_name NVARCHAR(300) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF COL_LENGTH(N'confserv.booking_mirror_booking', N'service_manager_name') IS NULL

    ALTER TABLE [confserv].[booking_mirror_booking]

    ADD service_manager_name NVARCHAR(300) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



-- BOOKING_MIRROR_DDL_END


-- ── Event items (BEO line items: menus, AV, setup, beverage) ────────────────

IF OBJECT_ID(N'[confserv].[booking_mirror_event_item]', N'U') IS NULL

CREATE TABLE [confserv].[booking_mirror_event_item] (

    id BIGINT NOT NULL IDENTITY(1,1),

    salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    mirror_event_id BIGINT NOT NULL,

    mirror_booking_id BIGINT NOT NULL,

    item_name NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    beo_section NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    beo_section_sort_order DECIMAL(10, 2) NULL,

    rich_description NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    description NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    item_type NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    actual_quantity DECIMAL(18, 4) NULL,

    actual_quantity_breakdown NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    booked_quantity DECIMAL(18, 4) NULL,

    serving_unit NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    unit_price DECIMAL(18, 4) NULL,

    sold_by_unit NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    revenue_classification NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    service_start_time NVARCHAR(32) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    service_end_time NVARCHAR(32) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    hide_quantity_on_beo BIT NULL,

    hide_price_on_beo BIT NULL,

    do_not_print_on_beo BIT NULL,

    sort_order DECIMAL(10, 2) NULL,

    booked_ext_price DECIMAL(18, 4) NULL,

    actual_ext_price DECIMAL(18, 4) NULL,

    admin_charge DECIMAL(18, 4) NULL,

    gratuity DECIMAL(18, 4) NULL,

    sales_discount DECIMAL(18, 4) NULL,

    display_on_beo BIT NULL,

    synced_at DATETIME2(7) NOT NULL CONSTRAINT [DF_bm_ei_synced] DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT [PK_confserv_booking_mirror_event_item] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [UQ_confserv_booking_mirror_event_item_sf] UNIQUE ([salesforce_id]),

    CONSTRAINT [FK_bm_ei_event] FOREIGN KEY ([mirror_event_id])

        REFERENCES [confserv].[booking_mirror_booking_event] ([id]),

    CONSTRAINT [FK_bm_ei_booking] FOREIGN KEY ([mirror_booking_id])

        REFERENCES [confserv].[booking_mirror_booking] ([id])

);

GO



IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_bm_event_item_event'

      AND object_id = OBJECT_ID(N'[confserv].[booking_mirror_event_item]', N'U')

)

    CREATE NONCLUSTERED INDEX [IX_bm_event_item_event]

        ON [confserv].[booking_mirror_event_item] ([mirror_event_id]);

GO



IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_bm_event_item_booking'

      AND object_id = OBJECT_ID(N'[confserv].[booking_mirror_event_item]', N'U')

)

    CREATE NONCLUSTERED INDEX [IX_bm_event_item_booking]

        ON [confserv].[booking_mirror_event_item] ([mirror_booking_id]);

GO



-- Link each event item back to its catalog origin (nihrm__ItemReference__c → nihrm__Item__c).

IF COL_LENGTH(N'confserv.booking_mirror_event_item', N'item_reference_salesforce_id') IS NULL

    ALTER TABLE [confserv].[booking_mirror_event_item]

    ADD item_reference_salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO



IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_bm_event_item_item_ref'

      AND object_id = OBJECT_ID(N'[confserv].[booking_mirror_event_item]', N'U')

)

    CREATE NONCLUSTERED INDEX [IX_bm_event_item_item_ref]

        ON [confserv].[booking_mirror_event_item] ([item_reference_salesforce_id]);

GO



-- ────────────────────────────────────────────────────────────────────────────────

-- TABLE: booking_mirror_beo_document

-- nihrm__BookingDocument__c — BEO documents linked to bookings.

-- ────────────────────────────────────────────────────────────────────────────────

CREATE TABLE [confserv].[booking_mirror_beo_document] (

    id BIGINT NOT NULL IDENTITY(1,1),

    salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    mirror_booking_id BIGINT NOT NULL,

    document_name NVARCHAR(80) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    document_number DECIMAL(18, 2) NULL,

    beo_name NVARCHAR(80) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    beo_status NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    beo_status_custom NVARCHAR(1300) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    document_status NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    document_type NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    event_date DATE NULL,

    is_revised BIT NULL,

    is_done BIT NULL,

    last_revised_date NVARCHAR(64) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    last_sent_date NVARCHAR(64) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    comments_setup NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    comments_food NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    comments_beverage NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    comments_audio_visual NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    advanced_booking NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    share_on_portal BIT NULL,

    distributed_internally BIT NULL,

    synced_at DATETIME2(7) NOT NULL CONSTRAINT [DF_bm_beodoc_synced] DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT [PK_confserv_booking_mirror_beo_document] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [UQ_confserv_bm_beodoc_sf] UNIQUE ([salesforce_id]),

    CONSTRAINT [FK_bm_beodoc_booking] FOREIGN KEY ([mirror_booking_id])

        REFERENCES [confserv].[booking_mirror_booking] ([id])

);

GO



IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_bm_beodoc_booking'

      AND object_id = OBJECT_ID(N'[confserv].[booking_mirror_beo_document]', N'U')

)

    CREATE NONCLUSTERED INDEX [IX_bm_beodoc_booking]

        ON [confserv].[booking_mirror_beo_document] ([mirror_booking_id]);

GO



IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_bm_beodoc_event_date'

      AND object_id = OBJECT_ID(N'[confserv].[booking_mirror_beo_document]', N'U')

)

    CREATE NONCLUSTERED INDEX [IX_bm_beodoc_event_date]

        ON [confserv].[booking_mirror_beo_document] ([event_date]);

GO






-- Delphi nihrm__DocumentTemplate__c artefacts pulled from Salesforce Files to ADLS Gen2.

IF OBJECT_ID(N'[confserv].[booking_mirror_document_template]', N'U') IS NULL

CREATE TABLE [confserv].[booking_mirror_document_template] (

    id BIGINT NOT NULL IDENTITY(1,1),

    salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    mirror_property_id BIGINT NOT NULL,

    template_name NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    template_type NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    is_active BIT NULL,

    file_extension NVARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    content_version_salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    adls_file_path NVARCHAR(1024) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    file_size_bytes BIGINT NULL,

    salesforce_modified_at DATETIME2(7) NULL,

    synced_at DATETIME2(7) NOT NULL CONSTRAINT [DF_bm_doctmpl_synced] DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT [PK_confserv_booking_mirror_document_template] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [UQ_confserv_bm_doctmpl_sf] UNIQUE ([salesforce_id]),

    CONSTRAINT [FK_bm_doctmpl_prop] FOREIGN KEY ([mirror_property_id])

        REFERENCES [confserv].[confserv_property] ([id])

);

GO



IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_bm_doctmpl_property'

      AND object_id = OBJECT_ID(N'[confserv].[booking_mirror_document_template]', N'U')

)

    CREATE NONCLUSTERED INDEX [IX_bm_doctmpl_property]

        ON [confserv].[booking_mirror_document_template] ([mirror_property_id]);

GO



-- BEO section headers per template (NIHRM ``nihrm__DocumentSection__c`` → mirror).

IF OBJECT_ID(N'[confserv].[booking_mirror_document_section]', N'U') IS NULL

CREATE TABLE [confserv].[booking_mirror_document_section] (

    id BIGINT NOT NULL IDENTITY(1,1),

    salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    mirror_property_id BIGINT NOT NULL,

    document_template_salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    section_name NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    is_guestroom_section BIT NULL,

    is_packages_section BIT NULL,

    synced_at DATETIME2(7) NOT NULL CONSTRAINT [DF_bm_docsec_synced] DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT [PK_confserv_booking_mirror_document_section] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [UQ_confserv_bm_docsec_sf] UNIQUE ([salesforce_id]),

    CONSTRAINT [FK_bm_docsec_prop] FOREIGN KEY ([mirror_property_id])

        REFERENCES [confserv].[confserv_property] ([id])

);

GO



IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_bm_docsec_property'

      AND object_id = OBJECT_ID(N'[confserv].[booking_mirror_document_section]', N'U')

)

    CREATE NONCLUSTERED INDEX [IX_bm_docsec_property]

        ON [confserv].[booking_mirror_document_section] ([mirror_property_id]);

GO



IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_bm_docsec_template'

      AND object_id = OBJECT_ID(N'[confserv].[booking_mirror_document_section]', N'U')

)

    CREATE NONCLUSTERED INDEX [IX_bm_docsec_template]

        ON [confserv].[booking_mirror_document_section] ([document_template_salesforce_id]);

GO



-- Revenue-classification-to-section mapping (NIHRM ``nihrm__DocumentSectionRevClass__c`` → mirror).

IF OBJECT_ID(N'[confserv].[booking_mirror_section_rev_class]', N'U') IS NULL

CREATE TABLE [confserv].[booking_mirror_section_rev_class] (

    id BIGINT NOT NULL IDENTITY(1,1),

    salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    mirror_property_id BIGINT NOT NULL,

    document_section_salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    section_name NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    revenue_classification_name NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    synced_at DATETIME2(7) NOT NULL CONSTRAINT [DF_bm_secrc_synced] DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT [PK_confserv_booking_mirror_section_rev_class] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [UQ_confserv_bm_secrc_sf] UNIQUE ([salesforce_id]),

    CONSTRAINT [FK_bm_secrc_prop] FOREIGN KEY ([mirror_property_id])

        REFERENCES [confserv].[confserv_property] ([id])

);

GO



IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_bm_secrc_property'

      AND object_id = OBJECT_ID(N'[confserv].[booking_mirror_section_rev_class]', N'U')

)

    CREATE NONCLUSTERED INDEX [IX_bm_secrc_property]

        ON [confserv].[booking_mirror_section_rev_class] ([mirror_property_id]);

GO



IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_bm_secrc_section'

      AND object_id = OBJECT_ID(N'[confserv].[booking_mirror_section_rev_class]', N'U')

)

    CREATE NONCLUSTERED INDEX [IX_bm_secrc_section]

        ON [confserv].[booking_mirror_section_rev_class] ([document_section_salesforce_id]);

GO



-- Add beo_section_salesforce_id FK column to booking_mirror_event_item.

IF COL_LENGTH(N'confserv.booking_mirror_event_item', N'beo_section_salesforce_id') IS NULL

    ALTER TABLE [confserv].[booking_mirror_event_item]

    ADD beo_section_salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

GO

IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_bm_event_item_beo_section'

      AND object_id = OBJECT_ID(N'[confserv].[booking_mirror_event_item]', N'U')

)

    CREATE NONCLUSTERED INDEX [IX_bm_event_item_beo_section]

        ON [confserv].[booking_mirror_event_item] ([beo_section_salesforce_id]);

GO



-- Catalog items per property (NIHRM ``nihrm__Item__c`` → mirror).

IF OBJECT_ID(N'[confserv].[booking_mirror_property_item]', N'U') IS NULL

CREATE TABLE [confserv].[booking_mirror_property_item] (

    id BIGINT NOT NULL IDENTITY(1,1),

    salesforce_id NVARCHAR(18) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,

    mirror_property_id BIGINT NOT NULL,

    item_name NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    beo_section NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    item_type NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    item_category_name NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    description NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    rich_description NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    unit_price DECIMAL(18, 4) NULL,

    serving_unit NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    sold_by_unit NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    admin_charge DECIMAL(10, 4) NULL,

    gratuity DECIMAL(10, 4) NULL,

    is_active BIT NULL,

    is_inclusive BIT NULL,

    hide_price_on_beo BIT NULL,

    hide_quantity_on_beo BIT NULL,

    do_not_print_on_beo BIT NULL,

    sort_order NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    revenue_classification NVARCHAR(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    synced_at DATETIME2(7) NOT NULL CONSTRAINT [DF_bm_propitem_synced] DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT [PK_confserv_booking_mirror_property_item] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [UQ_confserv_bm_propitem_sf] UNIQUE ([salesforce_id]),

    CONSTRAINT [FK_bm_propitem_prop] FOREIGN KEY ([mirror_property_id])

        REFERENCES [confserv].[confserv_property] ([id])

);

GO



IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_bm_propitem_property'

      AND object_id = OBJECT_ID(N'[confserv].[booking_mirror_property_item]', N'U')

)

    CREATE NONCLUSTERED INDEX [IX_bm_propitem_property]

        ON [confserv].[booking_mirror_property_item] ([mirror_property_id]);

GO



-- ── ConfServ booking job (1:1 with booking_mirror_booking) ────────────────

-- Processing lifecycle + client session link. Populated by booking pull sync (PENDING).
IF OBJECT_ID(N'[confserv].[confserv_booking_job]', N'U') IS NULL

CREATE TABLE [confserv].[confserv_booking_job] (

    id BIGINT NOT NULL IDENTITY(1,1),

    mirror_booking_id BIGINT NOT NULL,

    status NVARCHAR(20) NOT NULL CONSTRAINT [DF_cbj_status] DEFAULT (N'PENDING'),

    session_link NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,

    assigned_external_user_id INT NULL,

    otp_code NVARCHAR(10) NULL,

    otp_expires_at DATETIME2(7) NULL,

    otp_attempts INT NOT NULL CONSTRAINT [DF_cbj_otp_attempts] DEFAULT (0),

    otp_verified BIT NOT NULL CONSTRAINT [DF_cbj_otp_verified] DEFAULT (0),

    created_at DATETIME2(7) NOT NULL CONSTRAINT [DF_cbj_created] DEFAULT (SYSUTCDATETIME()),

    updated_at DATETIME2(7) NOT NULL CONSTRAINT [DF_cbj_updated] DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT [PK_confserv_booking_job] PRIMARY KEY CLUSTERED (id),

    CONSTRAINT [UQ_confserv_booking_job_booking] UNIQUE ([mirror_booking_id]),

    CONSTRAINT [FK_cbj_booking] FOREIGN KEY ([mirror_booking_id])

        REFERENCES [confserv].[booking_mirror_booking] ([id]),

    CONSTRAINT [FK_cbj_assigned_ext_user] FOREIGN KEY ([assigned_external_user_id])

        REFERENCES [confserv].[confserv_external_user]([external_user_id]),

    CONSTRAINT [CK_cbj_status] CHECK ([status] IN (

        N'PENDING', N'INITIATED', N'ENGAGED', N'URGENT', N'FAILED'))

);

GO



IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_cbj_status'

      AND object_id = OBJECT_ID(N'[confserv].[confserv_booking_job]', N'U')

)

    CREATE NONCLUSTERED INDEX [IX_cbj_status]

        ON [confserv].[confserv_booking_job] ([status]);

GO



IF NOT EXISTS (

    SELECT 1 FROM sys.indexes

    WHERE name = N'IX_cbj_assigned_ext_user'

      AND object_id = OBJECT_ID(N'[confserv].[confserv_booking_job]', N'U')

)

    CREATE INDEX [IX_cbj_assigned_ext_user]

        ON [confserv].[confserv_booking_job]([assigned_external_user_id]);

GO



-- ── In-app notifications (after booking mirror + job) ─────────────────────

IF OBJECT_ID(N'[confserv].[confserv_notification]', N'U') IS NULL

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

GO

CREATE INDEX [IX_cn_property_status] ON [confserv].[confserv_notification]([property_id], [status]);

GO

CREATE INDEX [IX_cn_created] ON [confserv].[confserv_notification]([created_at] DESC);

GO


-- ── Delphi sync run audit (T10 control plane — last pull per operation) ─────
IF OBJECT_ID(N'[confserv].[confserv_delphi_sync_run]', N'U') IS NULL
CREATE TABLE [confserv].[confserv_delphi_sync_run] (
    sync_run_id BIGINT NOT NULL IDENTITY(1,1),
    operation_key NVARCHAR(40) NOT NULL,
    property_id BIGINT NULL,
    params_json NVARCHAR(MAX) NULL,
    result_json NVARCHAR(MAX) NULL,
    status NVARCHAR(20) NOT NULL CONSTRAINT [DF_cdsr_status] DEFAULT (N'success'),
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
GO

CREATE INDEX [IX_cdsr_operation_property_finished]
    ON [confserv].[confserv_delphi_sync_run]([operation_key], [property_id], [finished_at] DESC);
GO

CREATE INDEX [IX_cdsr_started]
    ON [confserv].[confserv_delphi_sync_run]([started_at] DESC);
GO


-- ── Booking job emails (outbound / inbound thread) ─────────────────────────
IF OBJECT_ID(N'[confserv].[confserv_booking_email]', N'U') IS NULL
CREATE TABLE [confserv].[confserv_booking_email] (
    id BIGINT NOT NULL IDENTITY(1,1),
    job_id BIGINT NOT NULL,
    direction NVARCHAR(10) NOT NULL,
    sender_email NVARCHAR(320) NOT NULL,
    sender_name NVARCHAR(255) NULL,
    recipient_to NVARCHAR(MAX) NOT NULL,
    recipient_cc NVARCHAR(MAX) NULL,
    recipient_bcc NVARCHAR(MAX) NULL,
    subject NVARCHAR(500) NOT NULL,
    body_html NVARCHAR(MAX) NOT NULL,
    body_text NVARCHAR(MAX) NULL,
    status NVARCHAR(20) NOT NULL CONSTRAINT [DF_cbe_status] DEFAULT (N'SENT'),
    message_id NVARCHAR(500) NULL,
    in_reply_to BIGINT NULL,
    attachments_json NVARCHAR(MAX) NULL,
    error_detail NVARCHAR(MAX) NULL,
    sent_at DATETIME2(7) NULL,
    created_at DATETIME2(7) NOT NULL CONSTRAINT [DF_cbe_created] DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT [PK_confserv_booking_email] PRIMARY KEY CLUSTERED (id),
    CONSTRAINT [FK_cbe_job] FOREIGN KEY ([job_id])
        REFERENCES [confserv].[confserv_booking_job] ([id]) ON DELETE CASCADE,
    CONSTRAINT [FK_cbe_in_reply_to] FOREIGN KEY ([in_reply_to])
        REFERENCES [confserv].[confserv_booking_email] ([id]),
    CONSTRAINT [CK_cbe_direction] CHECK ([direction] IN (N'OUTBOUND', N'INBOUND')),
    CONSTRAINT [CK_cbe_email_status] CHECK ([status] IN (
        N'SENT', N'DELIVERED', N'FAILED', N'DRAFT'))
);
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_cbe_job_id'
      AND object_id = OBJECT_ID(N'[confserv].[confserv_booking_email]', N'U')
)
    CREATE NONCLUSTERED INDEX [IX_cbe_job_id]
        ON [confserv].[confserv_booking_email] ([job_id], [created_at] DESC);
GO


-- ─────────────────────────────────────────────────────────────────────────────
-- AI Extraction Pipeline tables
-- ─────────────────────────────────────────────────────────────────────────────

-- Tracks each client document upload + AI extraction attempt.

IF OBJECT_ID(N'[confserv].[confserv_extraction_job]', N'U') IS NULL
CREATE TABLE [confserv].[confserv_extraction_job] (
    id                   BIGINT NOT NULL IDENTITY(1,1),
    mirror_booking_id    BIGINT NOT NULL,
    mirror_event_id      BIGINT NULL,
    mirror_property_id   BIGINT NOT NULL,
    session_token        NVARCHAR(128) NOT NULL,
    original_file_name   NVARCHAR(500) NOT NULL,
    file_size_bytes      BIGINT NULL,
    adls_file_path       NVARCHAR(1024) NULL,
    run_id               NVARCHAR(64) NULL,
    status               NVARCHAR(32) NOT NULL CONSTRAINT [DF_extjob_status] DEFAULT (N'PENDING'),
    progress_pct         INT NOT NULL CONSTRAINT [DF_extjob_pct] DEFAULT (0),
    sections_processed   INT NULL,
    catalog_items_checked INT NULL,
    result_json          NVARCHAR(MAX) NULL,
    error_detail         NVARCHAR(MAX) NULL,
    extraction_mode      NVARCHAR(20) NOT NULL CONSTRAINT [DF_extjob_mode] DEFAULT (N'document'),
    events_mapped        INT NULL,
    events_total         INT NULL,
    event_gap_details    NVARCHAR(MAX) NULL,
    source_document_text NVARCHAR(MAX) NULL,
    created_at           DATETIME2(7) NOT NULL CONSTRAINT [DF_extjob_created] DEFAULT (SYSUTCDATETIME()),
    completed_at         DATETIME2(7) NULL,
    CONSTRAINT [PK_confserv_extraction_job] PRIMARY KEY CLUSTERED (id),
    CONSTRAINT [FK_extjob_booking] FOREIGN KEY ([mirror_booking_id])
        REFERENCES [confserv].[booking_mirror_booking] ([id]),
    CONSTRAINT [FK_extjob_property] FOREIGN KEY ([mirror_property_id])
        REFERENCES [confserv].[confserv_property] ([id]),
    CONSTRAINT [CK_extjob_status] CHECK ([status] IN (
        N'PENDING', N'PARSING', N'EXTRACTING', N'MATCHING', N'COMPLETE', N'FAILED'))
);
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_extjob_booking'
      AND object_id = OBJECT_ID(N'[confserv].[confserv_extraction_job]', N'U')
)
    CREATE NONCLUSTERED INDEX [IX_extjob_booking]
        ON [confserv].[confserv_extraction_job] ([mirror_booking_id]);
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_extjob_token'
      AND object_id = OBJECT_ID(N'[confserv].[confserv_extraction_job]', N'U')
)
    CREATE NONCLUSTERED INDEX [IX_extjob_token]
        ON [confserv].[confserv_extraction_job] ([session_token]);
GO


-- One row per matched (or unmatched) item found in the uploaded document.

IF OBJECT_ID(N'[confserv].[confserv_extraction_result]', N'U') IS NULL
CREATE TABLE [confserv].[confserv_extraction_result] (
    id                    BIGINT NOT NULL IDENTITY(1,1),
    extraction_job_id     BIGINT NOT NULL,
    mirror_event_id       BIGINT NULL,
    property_item_id      BIGINT NULL,
    property_item_sf_id   NVARCHAR(18) NULL,
    item_name             NVARCHAR(500) NOT NULL,
    beo_section           NVARCHAR(255) NULL,
    beo_section_sf_id     NVARCHAR(18) NULL,
    extracted_quantity     DECIMAL(18,4) NULL,
    extracted_unit_price   DECIMAL(18,4) NULL,
    confidence            DECIMAL(5,3) NOT NULL CONSTRAINT [DF_extres_conf] DEFAULT (0.0),
    snippet               NVARCHAR(500) NULL,
    match_status          NVARCHAR(32) NOT NULL,
    user_accepted         BIT NULL,
    approved_at           DATETIME2(7) NULL,
    approved_by           NVARCHAR(200) NULL,
    rejected_at           DATETIME2(7) NULL,
    rejected_reason       NVARCHAR(500) NULL,
    target_event_id       BIGINT NULL,
    target_beo_section    NVARCHAR(255) NULL,
    created_at            DATETIME2(7) NOT NULL CONSTRAINT [DF_extres_created] DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT [PK_confserv_extraction_result] PRIMARY KEY CLUSTERED (id),
    CONSTRAINT [FK_extres_job] FOREIGN KEY ([extraction_job_id])
        REFERENCES [confserv].[confserv_extraction_job] ([id]) ON DELETE CASCADE,
    CONSTRAINT [CK_extres_match] CHECK ([match_status] IN (
        N'MATCHED', N'REVIEW', N'NOT_AVAILABLE'))
);
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_extres_job'
      AND object_id = OBJECT_ID(N'[confserv].[confserv_extraction_result]', N'U')
)
    CREATE NONCLUSTERED INDEX [IX_extres_job]
        ON [confserv].[confserv_extraction_result] ([extraction_job_id]);
GO


-- ─────────────────────────────────────────────────────────────────────────────
-- Event Item source column (delphi / ai / manual / review)
-- ─────────────────────────────────────────────────────────────────────────────

IF COL_LENGTH(N'confserv.booking_mirror_event_item', N'source') IS NULL
    ALTER TABLE [confserv].[booking_mirror_event_item]
    ADD source NVARCHAR(10) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;
GO

IF COL_LENGTH(N'confserv.booking_mirror_event_item', N'extraction_result_id') IS NULL
    ALTER TABLE [confserv].[booking_mirror_event_item]
    ADD [extraction_result_id] BIGINT NULL;
GO


-- ─────────────────────────────────────────────────────────────────────────────
-- Event Item field-level changelog (audit trail)
-- ─────────────────────────────────────────────────────────────────────────────

IF OBJECT_ID(N'[confserv].[confserv_event_item_changelog]', N'U') IS NULL
CREATE TABLE [confserv].[confserv_event_item_changelog] (
    id                BIGINT NOT NULL IDENTITY(1,1),
    event_item_id     BIGINT NOT NULL,
    mirror_booking_id BIGINT NOT NULL,
    field_name        NVARCHAR(100) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    old_value         NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    new_value         NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    changed_by        NVARCHAR(10) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    changed_by_name   NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    changed_at        DATETIME2(7) NOT NULL CONSTRAINT [DF_eicl_changed] DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT [PK_confserv_eicl] PRIMARY KEY CLUSTERED (id),
    CONSTRAINT [FK_eicl_event_item] FOREIGN KEY ([event_item_id])
        REFERENCES [confserv].[booking_mirror_event_item] ([id]),
    CONSTRAINT [FK_eicl_booking] FOREIGN KEY ([mirror_booking_id])
        REFERENCES [confserv].[booking_mirror_booking] ([id])
);
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_eicl_item'
      AND object_id = OBJECT_ID(N'[confserv].[confserv_event_item_changelog]', N'U')
)
    CREATE NONCLUSTERED INDEX [IX_eicl_item]
        ON [confserv].[confserv_event_item_changelog] ([event_item_id]);
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'IX_eicl_booking'
      AND object_id = OBJECT_ID(N'[confserv].[confserv_event_item_changelog]', N'U')
)
    CREATE NONCLUSTERED INDEX [IX_eicl_booking]
        ON [confserv].[confserv_event_item_changelog] ([mirror_booking_id]);
GO

-- ─────────────────────────────────────────────────────────────────────────────
-- Acceptance tracking on event items
-- ─────────────────────────────────────────────────────────────────────────────

IF COL_LENGTH(N'confserv.booking_mirror_event_item', N'accepted_at') IS NULL
    ALTER TABLE [confserv].[booking_mirror_event_item]
    ADD accepted_at DATETIME2(7) NULL;
GO

IF COL_LENGTH(N'confserv.booking_mirror_event_item', N'accepted_by') IS NULL
    ALTER TABLE [confserv].[booking_mirror_event_item]
    ADD accepted_by NVARCHAR(10) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;
GO

IF COL_LENGTH(N'confserv.booking_mirror_event_item', N'accepted_by_name') IS NULL
    ALTER TABLE [confserv].[booking_mirror_event_item]
    ADD accepted_by_name NVARCHAR(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;
GO

-- ─────────────────────────────────────────────────────────────────────────────
-- Per-user table view catalog + preferences (column visibility / order)
-- ─────────────────────────────────────────────────────────────────────────────

IF OBJECT_ID(N'[confserv].[confserv_table_view]', N'U') IS NULL
CREATE TABLE [confserv].[confserv_table_view] (
    id                INT NOT NULL IDENTITY(1,1),
    view_key          NVARCHAR(80) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    label             NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    description       NVARCHAR(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    portal_scope      NVARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    source_table      NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    catalog_version   INT NOT NULL CONSTRAINT [DF_ctv_version] DEFAULT ((1)),
    is_active         BIT NOT NULL CONSTRAINT [DF_ctv_active] DEFAULT ((1)),
    created_at        DATETIME2(7) NOT NULL CONSTRAINT [DF_ctv_created] DEFAULT (SYSUTCDATETIME()),
    updated_at        DATETIME2(7) NOT NULL CONSTRAINT [DF_ctv_updated] DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT [PK_confserv_table_view] PRIMARY KEY CLUSTERED (id),
    CONSTRAINT [UQ_confserv_table_view_key] UNIQUE ([view_key]),
    CONSTRAINT [CK_ctv_scope] CHECK ([portal_scope] IN (N'admin', N'internal'))
);
GO

IF OBJECT_ID(N'[confserv].[confserv_table_view_column]', N'U') IS NULL
CREATE TABLE [confserv].[confserv_table_view_column] (
    id                INT NOT NULL IDENTITY(1,1),
    view_id           INT NOT NULL,
    column_key        NVARCHAR(80) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    label             NVARCHAR(120) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    default_visible   BIT NOT NULL CONSTRAINT [DF_ctvc_visible] DEFAULT ((1)),
    default_order     INT NOT NULL CONSTRAINT [DF_ctvc_order] DEFAULT ((0)),
    is_sortable       BIT NOT NULL CONSTRAINT [DF_ctvc_sortable] DEFAULT ((1)),
    is_locked         BIT NOT NULL CONSTRAINT [DF_ctvc_locked] DEFAULT ((0)),
    is_virtual        BIT NOT NULL CONSTRAINT [DF_ctvc_virtual] DEFAULT ((0)),
    format_hint       NVARCHAR(20) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
    CONSTRAINT [PK_confserv_table_view_column] PRIMARY KEY CLUSTERED (id),
    CONSTRAINT [FK_ctvc_view] FOREIGN KEY ([view_id]) REFERENCES [confserv].[confserv_table_view]([id]),
    CONSTRAINT [UQ_ctvc_view_column] UNIQUE ([view_id], [column_key])
);
GO

IF OBJECT_ID(N'[confserv].[confserv_user_table_preference]', N'U') IS NULL
CREATE TABLE [confserv].[confserv_user_table_preference] (
    id                BIGINT NOT NULL IDENTITY(1,1),
    user_id           BIGINT NOT NULL,
    view_id           INT NOT NULL,
    preference_json   NVARCHAR(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    created_at        DATETIME2(7) NOT NULL CONSTRAINT [DF_cutp_created] DEFAULT (SYSUTCDATETIME()),
    updated_at        DATETIME2(7) NOT NULL CONSTRAINT [DF_cutp_updated] DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT [PK_confserv_user_table_preference] PRIMARY KEY CLUSTERED (id),
    CONSTRAINT [FK_cutp_user] FOREIGN KEY ([user_id]) REFERENCES [confserv].[users]([id]),
    CONSTRAINT [FK_cutp_view] FOREIGN KEY ([view_id]) REFERENCES [confserv].[confserv_table_view]([id]),
    CONSTRAINT [UQ_cutp_user_view] UNIQUE ([user_id], [view_id])
);
GO
