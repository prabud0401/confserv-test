# SQLite vs Azure SQL: table and column inventory

## How this project uses databases

| Mode | `DB_ENGINE` | Engine | Typical file / server |
|------|-------------|--------|------------------------|
| Local dev (default) | `sqlite` (default in `config/settings`) | `django.db.backends.sqlite3` | `backend.../db.sqlite3` |
| Shared / production | `mssql` | `mssql` (`mssql-django`) | **Azure SQL** — **not** MySQL |

**Moving “fully” off SQLite** means pointing Django at **Azure SQL** (`DB_ENGINE=mssql`, firewall, credentials). **MySQL** would require a different Django DB backend and schema migration; this codebase is built around **T-SQL / Azure SQL**, not MySQL.

---

## Part A — Tables Django creates in SQLite (`db.sqlite3`)

Auto-generated after `python manage.py migrate`. Includes **Django auth**, **JWT blacklist**, and all **`managed=True`** **`conf_serv_*`** application tables. Your SQLite file may also contain **`users`** / **`user_*`** link tables if historical migrations created them—even though `Users` is **`managed=False`** in current models (Azure uses **`[confserv].[users]`**).

**Tables:** 47

## `auth_group`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | INTEGER | NO | yes |
| name | varchar(150) | NO |  |

## `auth_group_permissions`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | INTEGER | NO | yes |
| group_id | INTEGER | NO |  |
| permission_id | INTEGER | NO |  |

## `auth_permission`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | INTEGER | NO | yes |
| content_type_id | INTEGER | NO |  |
| codename | varchar(100) | NO |  |
| name | varchar(255) | NO |  |

## `conf_serv_access_rule`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| role | varchar(20) | NO |  |
| resource | varchar(30) | NO |  |
| action | varchar(20) | NO |  |
| is_allowed | bool | NO |  |
| conditions | TEXT | NO |  |
| created_at | datetime | NO |  |

## `conf_serv_audit_log`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| action | varchar(100) | NO |  |
| field_name | varchar(200) | NO |  |
| old_value | TEXT | NO |  |
| new_value | TEXT | NO |  |
| changed_by | varchar(300) | NO |  |
| change_source | varchar(20) | NO |  |
| notes | TEXT | NO |  |
| ip_address | char(39) | YES |  |
| created_at | datetime | NO |  |
| event_id | char(32) | NO |  |
| submission_id | char(32) | YES |  |
| change_reason | TEXT | NO |  |
| reference_email_id | char(32) | YES |  |

## `conf_serv_av_selection`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| equipment_code | varchar(100) | NO |  |
| equipment_name | varchar(300) | NO |  |
| quantity | integer unsigned | NO |  |
| notes | TEXT | NO |  |
| created_at | datetime | NO |  |
| submission_id | char(32) | NO |  |
| rich_description | TEXT | NO |  |
| routing | varchar(100) | NO |  |
| sold_by_unit | varchar(50) | NO |  |
| unit_price | decimal | YES |  |
| vendor_name | varchar(200) | NO |  |

## `conf_serv_delphi_field`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| api_name | varchar(200) | NO |  |
| label | varchar(300) | NO |  |
| field_type | varchar(50) | NO |  |
| length | INTEGER | NO |  |
| precision | INTEGER | NO |  |
| scale | INTEGER | NO |  |
| is_required | bool | NO |  |
| is_createable | bool | NO |  |
| is_updateable | bool | NO |  |
| is_filterable | bool | NO |  |
| is_sortable | bool | NO |  |
| is_custom | bool | NO |  |
| default_value | TEXT | NO |  |
| reference_to | varchar(200) | NO |  |
| relationship_name | varchar(200) | NO |  |
| is_used_in_code | bool | NO |  |
| created_at | datetime | NO |  |
| updated_at | datetime | NO |  |
| sobject_id | char(32) | NO |  |

## `conf_serv_delphi_object`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| api_name | varchar(200) | NO |  |
| label | varchar(200) | NO |  |
| label_plural | varchar(200) | NO |  |
| key_prefix | varchar(10) | NO |  |
| is_queryable | bool | NO |  |
| is_createable | bool | NO |  |
| is_updateable | bool | NO |  |
| field_count | INTEGER | NO |  |
| picklist_field_count | INTEGER | NO |  |
| relationship_count | INTEGER | NO |  |
| last_described_at | datetime | YES |  |
| created_at | datetime | NO |  |
| updated_at | datetime | NO |  |
| org_id | char(32) | NO |  |

## `conf_serv_delphi_org`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| org_key | varchar(30) | NO |  |
| domain | varchar(100) | NO |  |
| display_name | varchar(200) | NO |  |
| is_active | bool | NO |  |
| last_synced_at | datetime | YES |  |
| created_at | datetime | NO |  |
| updated_at | datetime | NO |  |

## `conf_serv_delphi_picklist_value`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| value | varchar(500) | NO |  |
| label | varchar(500) | NO |  |
| is_active | bool | NO |  |
| is_default | bool | NO |  |
| sort_order | INTEGER | NO |  |
| created_at | datetime | NO |  |
| field_id | char(32) | NO |  |

## `conf_serv_delphi_property`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| salesforce_id | varchar(18) | NO |  |
| name | varchar(300) | NO |  |
| hotel_code | varchar(50) | NO |  |
| is_active | bool | NO |  |
| created_at | datetime | NO |  |
| updated_at | datetime | NO |  |
| org_id | char(32) | NO |  |
| last_extracted_at | datetime | YES |  |
| option_count | INTEGER | NO |  |

## `conf_serv_delphi_property_option`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| section | varchar(30) | NO |  |
| option_name | varchar(500) | NO |  |
| option_category | varchar(200) | NO |  |
| option_detail | TEXT | NO |  |
| is_active | bool | NO |  |
| last_synced_at | datetime | NO |  |
| created_at | datetime | NO |  |
| property_id | char(32) | NO |  |
| option_key | varchar(255) | NO |  |

## `conf_serv_email_log`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| direction | varchar(10) | NO |  |
| email_type | varchar(30) | NO |  |
| status | varchar(20) | NO |  |
| from_address | varchar(254) | NO |  |
| to_address | varchar(254) | NO |  |
| subject | varchar(1000) | NO |  |
| body_preview | TEXT | NO |  |
| sent_at | datetime | YES |  |
| received_at | datetime | YES |  |
| created_at | datetime | NO |  |
| event_id | char(32) | NO |  |
| inbound_email_id | char(32) | YES |  |
| submission_id | char(32) | YES |  |

## `conf_serv_event`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| delphi_booking_id | varchar(100) | NO |  |
| delphi_account_id | varchar(100) | NO |  |
| event_name | varchar(500) | NO |  |
| event_date | date | NO |  |
| start_time | time | NO |  |
| end_time | time | NO |  |
| event_classification | varchar(200) | NO |  |
| function_room | varchar(300) | NO |  |
| agreed_attendance | integer unsigned | NO |  |
| guaranteed_attendance | integer unsigned | NO |  |
| function_room_rental | decimal | NO |  |
| fb_minimum | decimal | NO |  |
| contracted_meal_type | varchar(50) | NO |  |
| hotel_name | varchar(300) | NO |  |
| hotel_code | varchar(50) | NO |  |
| client_name | varchar(300) | NO |  |
| client_email | varchar(254) | NO |  |
| client_phone | varchar(50) | NO |  |
| client_company | varchar(300) | NO |  |
| onsite_contact_name | varchar(300) | NO |  |
| onsite_contact_email | varchar(254) | NO |  |
| status | varchar(20) | NO |  |
| created_at | datetime | NO |  |
| updated_at | datetime | NO |  |
| parent_event_id | char(32) | YES |  |
| property_id | char(32) | YES |  |

## `conf_serv_field_approval`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| field_name | varchar(200) | NO |  |
| field_value | TEXT | NO |  |
| decision | varchar(20) | NO |  |
| reviewer_notes | TEXT | NO |  |
| reviewed_by | varchar(300) | NO |  |
| reviewed_at | datetime | YES |  |
| created_at | datetime | NO |  |
| updated_at | datetime | NO |  |
| submission_id | char(32) | NO |  |

## `conf_serv_field_ownership`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| field | varchar(200) | NO |  |
| label | varchar(300) | NO |  |
| owner | varchar(20) | NO |  |
| section | varchar(100) | NO |  |

## `conf_serv_hotel_branding`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| hotel_code | varchar(50) | NO |  |
| hotel_name | varchar(300) | NO |  |
| logo_url | varchar(2000) | NO |  |
| primary_color | varchar(7) | NO |  |
| secondary_color | varchar(7) | NO |  |
| email_template | TEXT | NO |  |
| email_from_name | varchar(300) | NO |  |
| email_from_address | varchar(254) | NO |  |
| menu_pdf_url | varchar(2000) | NO |  |
| cs_director | varchar(300) | NO |  |
| cs_manager | varchar(300) | NO |  |
| created_at | datetime | NO |  |
| updated_at | datetime | NO |  |
| property_id | char(32) | YES |  |

## `conf_serv_hotel_menu`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| hotel_code | varchar(50) | NO |  |
| menu_item_code | varchar(100) | NO |  |
| menu_item_name | varchar(300) | NO |  |
| menu_category | varchar(100) | NO |  |
| description | TEXT | NO |  |
| price | decimal | NO |  |
| is_active | bool | NO |  |
| last_synced_at | datetime | NO |  |
| created_at | datetime | NO |  |
| property_id | char(32) | YES |  |

## `conf_serv_inbound_email`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| graph_message_id | varchar(500) | NO |  |
| from_address | varchar(254) | NO |  |
| subject | varchar(1000) | NO |  |
| body_preview | TEXT | NO |  |
| received_at | datetime | NO |  |
| processed_at | datetime | NO |  |
| extraction_status | varchar(20) | NO |  |
| extracted_data | TEXT | NO |  |
| event_id | char(32) | YES |  |
| submission_id | char(32) | YES |  |

## `conf_serv_internal_user`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| email | varchar(254) | NO |  |
| display_name | varchar(200) | NO |  |
| role | varchar(20) | NO |  |
| is_active | bool | NO |  |
| last_login_at | datetime | YES |  |
| notes | TEXT | NO |  |
| created_at | datetime | NO |  |
| updated_at | datetime | NO |  |

## `conf_serv_internal_user_properties`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | INTEGER | NO | yes |
| confservinternaluser_id | char(32) | NO |  |
| confservproperty_id | char(32) | NO |  |

## `conf_serv_job`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| event_name | varchar(500) | NO |  |
| client_name | varchar(300) | NO |  |
| client_email | varchar(254) | NO |  |
| hotel_code | varchar(50) | NO |  |
| hotel_name | varchar(300) | NO |  |
| status | varchar(30) | NO |  |
| priority | varchar(10) | NO |  |
| assigned_to | varchar(300) | YES |  |
| current_step | varchar(500) | NO |  |
| error_count | integer unsigned | NO |  |
| warning_count | integer unsigned | NO |  |
| log_count | integer unsigned | NO |  |
| last_activity | datetime | NO |  |
| metadata | TEXT | NO |  |
| created_at | datetime | NO |  |
| updated_at | datetime | NO |  |
| completed_at | datetime | YES |  |
| event_id | char(32) | NO |  |
| submission_id | char(32) | YES |  |
| blob_base_path | varchar(500) | NO |  |
| property_id | char(32) | YES |  |

## `conf_serv_job_log`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| action | varchar(50) | NO |  |
| level | varchar(10) | NO |  |
| actor | varchar(300) | NO |  |
| actor_role | varchar(20) | NO |  |
| summary | varchar(1000) | NO |  |
| details | TEXT | NO |  |
| metadata | TEXT | NO |  |
| status_before | varchar(30) | NO |  |
| status_after | varchar(30) | NO |  |
| is_error | bool | NO |  |
| is_resolved | bool | NO |  |
| resolution_notes | TEXT | NO |  |
| resolved_by | varchar(300) | NO |  |
| resolved_at | datetime | YES |  |
| related_entity_type | varchar(50) | NO |  |
| related_entity_id | varchar(100) | NO |  |
| can_retry | bool | NO |  |
| retry_action | varchar(50) | NO |  |
| created_at | datetime | NO |  |
| job_id | char(32) | NO |  |

## `conf_serv_menu_selection`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| menu_item_code | varchar(100) | NO |  |
| menu_item_name | varchar(300) | NO |  |
| menu_category | varchar(100) | NO |  |
| quantity | integer unsigned | NO |  |
| notes | TEXT | NO |  |
| created_at | datetime | NO |  |
| submission_id | char(32) | NO |  |
| beo_section | varchar(50) | NO |  |
| item_type | varchar(50) | NO |  |
| quantity_breakdown | varchar(200) | NO |  |
| revenue_classification | varchar(50) | NO |  |
| rich_description | TEXT | NO |  |
| serving_unit | varchar(100) | NO |  |
| sold_by_unit | varchar(50) | NO |  |
| unit_price | decimal | YES |  |

## `conf_serv_portal_link`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| token | varchar(255) | NO |  |
| created_at | datetime | NO |  |
| sent_at | datetime | YES |  |
| first_opened_at | datetime | YES |  |
| last_accessed_at | datetime | YES |  |
| expires_at | datetime | NO |  |
| is_active | bool | NO |  |
| access_count | integer unsigned | NO |  |
| email_sent_to | varchar(254) | NO |  |
| reminder_count | integer unsigned | NO |  |
| last_reminder_sent_at | datetime | YES |  |
| event_id | char(32) | NO |  |
| max_uses | integer unsigned | NO |  |

## `conf_serv_property`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| hotel_code | varchar(20) | NO |  |
| hotel_name | varchar(200) | NO |  |
| address | TEXT | NO |  |
| city | varchar(100) | NO |  |
| state | varchar(50) | NO |  |
| timezone | varchar(50) | NO |  |
| is_active | bool | NO |  |
| delphi_property_id | varchar(100) | NO |  |
| contact_email | varchar(254) | NO |  |
| contact_phone | varchar(30) | NO |  |
| cs_director | varchar(100) | NO |  |
| cs_manager | varchar(100) | NO |  |
| created_at | datetime | NO |  |
| updated_at | datetime | NO |  |
| region_id | char(32) | YES |  |

## `conf_serv_region`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| name | varchar(100) | NO |  |
| code | varchar(20) | NO |  |
| description | TEXT | NO |  |
| is_active | bool | NO |  |
| created_at | datetime | NO |  |
| updated_at | datetime | NO |  |

## `conf_serv_revision`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| revision_number | integer unsigned | NO |  |
| changed_fields | TEXT | NO |  |
| changed_by | varchar(300) | NO |  |
| change_source | varchar(20) | NO |  |
| notes | TEXT | NO |  |
| created_at | datetime | NO |  |
| submission_id | char(32) | NO |  |

## `conf_serv_service_health`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| service_name | varchar(30) | NO |  |
| status | varchar(20) | NO |  |
| last_check_at | datetime | YES |  |
| response_time_ms | INTEGER | YES |  |
| error_message | TEXT | NO |  |
| metadata | TEXT | NO |  |
| consecutive_failures | INTEGER | NO |  |

## `conf_serv_setup_selection`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| setup_type | varchar(100) | NO |  |
| setup_name | varchar(300) | NO |  |
| capacity | integer unsigned | NO |  |
| notes | TEXT | NO |  |
| created_at | datetime | NO |  |
| submission_id | char(32) | NO |  |
| item_type | varchar(50) | NO |  |
| rich_description | TEXT | NO |  |
| sold_by_unit | varchar(50) | NO |  |
| unit_price | decimal | YES |  |

## `conf_serv_submission`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| status | varchar(30) | NO |  |
| revision_number | integer unsigned | NO |  |
| input_method | varchar(20) | NO |  |
| room_setup | TEXT | NO |  |
| room_setup_notes | TEXT | NO |  |
| catering_menu_items | TEXT | NO |  |
| catering_notes | TEXT | NO |  |
| dietary_requirements | TEXT | NO |  |
| beverage_selections | TEXT | NO |  |
| beverage_notes | TEXT | NO |  |
| av_selections | TEXT | NO |  |
| av_notes | TEXT | NO |  |
| misc_items | TEXT | NO |  |
| misc_notes | TEXT | NO |  |
| guaranteed_count | integer unsigned | NO |  |
| onsite_contact_name | varchar(300) | NO |  |
| onsite_contact_email | varchar(254) | NO |  |
| general_notes | TEXT | NO |  |
| submitted_by | varchar(300) | NO |  |
| submitted_at | datetime | YES |  |
| reviewed_by | varchar(300) | NO |  |
| reviewed_at | datetime | YES |  |
| created_at | datetime | NO |  |
| updated_at | datetime | NO |  |
| event_id | char(32) | NO |  |

## `conf_serv_system_config`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| key | varchar(100) | NO |  |
| value | TEXT | NO |  |
| value_type | varchar(20) | NO |  |
| category | varchar(30) | NO |  |
| description | TEXT | NO |  |
| is_sensitive | bool | NO |  |
| updated_by | varchar(200) | NO |  |
| updated_at | datetime | NO |  |
| created_at | datetime | NO |  |

## `conf_serv_uploaded_document`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | char(32) | NO | yes |
| file_name | varchar(500) | NO |  |
| file_type | varchar(50) | NO |  |
| file_size | integer unsigned | NO |  |
| file_url | varchar(2000) | NO |  |
| extraction_status | varchar(20) | NO |  |
| extracted_data | TEXT | NO |  |
| extraction_errors | TEXT | NO |  |
| uploaded_at | datetime | NO |  |
| processed_at | datetime | YES |  |
| submission_id | char(32) | NO |  |

## `cs_portal_permission`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| permission_id | INTEGER | YES | yes |
| key | VARCHAR(50) | NO |  |
| label | VARCHAR(100) | NO |  |
| description | VARCHAR(255) | YES |  |
| category | VARCHAR(50) | YES |  |
| sort_order | INTEGER | NO |  |

## `cs_portal_role`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| portal_role_id | INTEGER | YES | yes |
| name | VARCHAR(50) | NO |  |
| description | VARCHAR(255) | YES |  |
| created_at | TEXT | NO |  |
| is_system | INTEGER | NO |  |

## `cs_portal_role_permission`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | INTEGER | YES | yes |
| portal_role_id | INTEGER | NO |  |
| permission_id | INTEGER | NO |  |

## `cs_portal_user_access`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| portal_user_access_id | INTEGER | YES | yes |
| email | VARCHAR(255) | NO |  |
| portal_role_id | INTEGER | NO |  |
| portfolio_wide | INTEGER | NO |  |
| is_active | INTEGER | NO |  |
| created_at | TEXT | NO |  |
| updated_at | TEXT | NO |  |
| receive_emails | INTEGER | NO |  |

## `cs_portal_user_access_property`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | INTEGER | YES | yes |
| portal_user_access_id | INTEGER | NO |  |
| property_id | INTEGER | NO | FK → unified property row (Azure **`BIGINT`**) |

## `confserv_property` (canonical Azure SQL; replaces legacy `cs_property` + `booking_mirror_property`)

SQLite inventory may not mirror this table; see **`confserv_create_tables.sql`**.

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | INTEGER | NO | yes |
| salesforce_id | VARCHAR(18) | YES |  |
| region_id | INTEGER | YES | FK `cs_region` |
| property_name | VARCHAR(500) | NO |  |
| property_address | VARCHAR(500) | YES |  |
| property_contact | VARCHAR(255) | YES |  |
| property_timezone | VARCHAR(50) | YES |  |
| is_active | INTEGER | NO |  |
| doc_merge_8 | TEXT | YES |  |
| doc_merge_10 | TEXT | YES |  |
| address_line_1 | VARCHAR(500) | YES |  |
| address_line_2 | VARCHAR(500) | YES |  |
| city | VARCHAR(200) | YES |  |
| postal_code | VARCHAR(50) | YES |  |
| country | VARCHAR(200) | YES |  |
| phone | VARCHAR(120) | YES |  |
| abbreviation | VARCHAR(100) | YES |  |
| property_code | VARCHAR(120) | YES |  |
| brand_name | VARCHAR(500) | YES |  |
| region | VARCHAR(200) | YES | SF / display label (not FK) |
| default_currency | VARCHAR(20) | YES |  |
| created_at | TEXT | NO |  |
| updated_at | TEXT | NO |  |

## `cs_region`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| region_id | INTEGER | YES | yes |
| region_code | VARCHAR(50) | NO |  |
| region_name | VARCHAR(100) | NO |  |
| region_description | VARCHAR(500) | YES |  |
| leadership_label | VARCHAR(255) | YES |  |
| sort_order | INTEGER | NO |  |
| is_active | INTEGER | NO |  |
| created_at | TEXT | YES |  |
| updated_at | TEXT | YES |  |

## `django_admin_log`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | INTEGER | NO | yes |
| object_id | TEXT | YES |  |
| object_repr | varchar(200) | NO |  |
| action_flag | smallint unsigned | NO |  |
| change_message | TEXT | NO |  |
| content_type_id | INTEGER | YES |  |
| user_id | bigint | NO |  |
| action_time | datetime | NO |  |

## `django_content_type`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | INTEGER | NO | yes |
| app_label | varchar(100) | NO |  |
| model | varchar(100) | NO |  |

## `django_migrations`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | INTEGER | NO | yes |
| app | varchar(255) | NO |  |
| name | varchar(255) | NO |  |
| applied | datetime | NO |  |

## `django_session`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| session_key | varchar(40) | NO | yes |
| session_data | TEXT | NO |  |
| expire_date | datetime | NO |  |

## `token_blacklist_blacklistedtoken`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| blacklisted_at | datetime | NO |  |
| token_id | bigint | NO |  |
| id | INTEGER | NO | yes |

## `token_blacklist_outstandingtoken`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| token | TEXT | NO |  |
| created_at | datetime | YES |  |
| expires_at | datetime | NO |  |
| user_id | bigint | YES |  |
| jti | varchar(255) | NO |  |
| id | INTEGER | NO | yes |

## `users`

| Column | SQLite type | nullable | PK |
|--------|-------------|----------|-----|
| id | INTEGER | YES | yes |
| password | VARCHAR(128) | NO |  |
| last_login | TEXT | YES |  |
| is_superuser | INTEGER | NO |  |
| is_staff | INTEGER | NO |  |
| is_active | INTEGER | NO |  |
| guid | CHAR(36) | NO |  |
| email | VARCHAR(150) | NO |  |
| first_name | VARCHAR(100) | YES |  |
| last_name | VARCHAR(100) | YES |  |
| created_at | TEXT | NO |  |
| updated_at | TEXT | NO |  |
| is_deleted | INTEGER | NO |  |

---

## Part B — Azure **confserv** tables used by the app (`managed = False`)

These map to **`[schema].[table]`** in **Azure SQL**. Django **does not** emit migrations for them; DDL lives in **`.knowledge/database/confserv_create_tables.sql`**. On **SQLite**, bracket names like `[confserv].[users]` do **not** resolve unless you add compatibility stubs—use **`DB_ENGINE=mssql`** against Azure for parity.

### `[confserv].[users]` (`user.models.Users`)

| Logical column (`db_column`) | Role |
|------------------------------|------|
| `id` | PK (`BigAutoField`) |
| `guid` | UUID |
| `email` | Login id (`USERNAME_FIELD`) |
| `first_name`, `last_name` | Profile |
| `created_at`, `updated_at` | Timestamps |
| `is_deleted` | Soft delete |

Plus **`PermissionsMixin` / `AbstractBaseUser`** extras stored with auth (see Django docs): **`password`**, **`last_login`**, **`is_superuser`**, **`is_staff`**, **`is_active`**, and M2M via **`user_users_groups`**, **`user_users_user_permissions`** (SQLite names follow Django defaults).

### `[confserv].[confserv_property]` (`ConfservPropertyRow`)

Unified portal + mirror catalogue: `id` (**BIGINT** PK), `salesforce_id` (**NULL** allowed for non-SF rows), `region_id` (FK `cs_region`), `property_name`, `property_address`, `property_contact`, `property_timezone`, `is_active`, `doc_merge_8`, `doc_merge_10`, `address_line_1`, `address_line_2`, `city`, `postal_code`, `country`, `phone`, `abbreviation`, `property_code`, `brand_name`, `region` (NVARCHAR label — not the FK), `default_currency`, `created_at`, `updated_at`. Unique filtered index on `salesforce_id` where not null.

`cs_portal_user_access_property.property_id` is **BIGINT** FK → `confserv_property.id`.

### `[confserv].[cs_portal_permission]` (`PortalPermission`)

`permission_id` (PK), `key`, `label`, `description`, `category`, `sort_order`

### `[confserv].[cs_portal_role]` (`PortalAccessRole`)

`portal_role_id` (PK), `name`, `description`, `is_system`, `created_at`

### `[confserv].[cs_portal_role_permission]` (`PortalRolePermission`)

`id` (PK), `portal_role_id`, `permission_id`

### `[confserv].[cs_portal_user_access]` (`PortalUserAccess`)

`portal_user_access_id` (PK), `email`, `portal_role_id`, `portfolio_wide`, `is_active`, `created_at`, `updated_at`, `receive_emails`

### `[confserv].[cs_portal_user_access_property]` (`PortalUserProperty`)

`id` (PK), `portal_user_access_id`, `property_id` (**BIGINT**, FK `[confserv].[confserv_property].[id]`)

---

## Part C — Checklist: move from SQLite to Azure SQL

1. Set **`DB_ENGINE=mssql`** and **`DB_HOST` / `DB_NAME` / `DB_USER` / `DB_PASSWORD`** (or Key Vault per `.env.example`).
2. Allow your client IP on the **Azure SQL firewall**.
3. **`python manage.py migrate`** against Azure (same migration history).
4. Ensure **`confserv`** DDL + portal RBAC exist on the server (run **`confserv_create_tables.sql`** once if greenfield).
5. Run **`confserv_seed_data.sql`** in SSMS or Azure Data Studio for portal allow-list rows as needed.

---

*Generated columns for Part A: `scripts/_dump_sqlite_schema.py`. Regenerate after schema changes.*

