-- ConfServ database schema (SQLite DDL)
-- Output: backend.highgate_conference_services/.knowledge/reference/conf_serv_schema_current.sql
--
-- Regenerate:
--   set DB_ENGINE=sqlite
--   python manage.py migrate
--   python scripts/dump_sqlite_schema.py
--
-- Notes:
--   - Production uses Azure SQL (MSSQL) via mssql-django; column types differ
--     (e.g. UUID as char(32), JSON/text, datetime).
--   - This file reflects django.contrib (auth, admin, contenttypes, sessions)
--     plus conf_serv after migration conf_serv.0010_property_fk_wiring.
--   - 35 tables total.

CREATE TABLE "auth_group" ("id" integer NOT NULL PRIMARY KEY AUTOINCREMENT, "name" varchar(150) NOT NULL UNIQUE);

CREATE TABLE "auth_group_permissions" ("id" integer NOT NULL PRIMARY KEY AUTOINCREMENT, "group_id" integer NOT NULL REFERENCES "auth_group" ("id") DEFERRABLE INITIALLY DEFERRED, "permission_id" integer NOT NULL REFERENCES "auth_permission" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE INDEX "auth_group_permissions_group_id_b120cbf9" ON "auth_group_permissions" ("group_id");
CREATE UNIQUE INDEX "auth_group_permissions_group_id_permission_id_0cd325b0_uniq" ON "auth_group_permissions" ("group_id", "permission_id");
CREATE INDEX "auth_group_permissions_permission_id_84c5c92e" ON "auth_group_permissions" ("permission_id");

CREATE TABLE "auth_permission" ("id" integer NOT NULL PRIMARY KEY AUTOINCREMENT, "content_type_id" integer NOT NULL REFERENCES "django_content_type" ("id") DEFERRABLE INITIALLY DEFERRED, "codename" varchar(100) NOT NULL, "name" varchar(255) NOT NULL);
CREATE INDEX "auth_permission_content_type_id_2f476e4b" ON "auth_permission" ("content_type_id");
CREATE UNIQUE INDEX "auth_permission_content_type_id_codename_01ab375a_uniq" ON "auth_permission" ("content_type_id", "codename");

CREATE TABLE "auth_user" ("id" integer NOT NULL PRIMARY KEY AUTOINCREMENT, "password" varchar(128) NOT NULL, "last_login" datetime NULL, "is_superuser" bool NOT NULL, "username" varchar(150) NOT NULL UNIQUE, "last_name" varchar(150) NOT NULL, "email" varchar(254) NOT NULL, "is_staff" bool NOT NULL, "is_active" bool NOT NULL, "date_joined" datetime NOT NULL, "first_name" varchar(150) NOT NULL);

CREATE TABLE "auth_user_groups" ("id" integer NOT NULL PRIMARY KEY AUTOINCREMENT, "user_id" integer NOT NULL REFERENCES "auth_user" ("id") DEFERRABLE INITIALLY DEFERRED, "group_id" integer NOT NULL REFERENCES "auth_group" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE INDEX "auth_user_groups_group_id_97559544" ON "auth_user_groups" ("group_id");
CREATE INDEX "auth_user_groups_user_id_6a12ed8b" ON "auth_user_groups" ("user_id");
CREATE UNIQUE INDEX "auth_user_groups_user_id_group_id_94350c0c_uniq" ON "auth_user_groups" ("user_id", "group_id");

CREATE TABLE "auth_user_user_permissions" ("id" integer NOT NULL PRIMARY KEY AUTOINCREMENT, "user_id" integer NOT NULL REFERENCES "auth_user" ("id") DEFERRABLE INITIALLY DEFERRED, "permission_id" integer NOT NULL REFERENCES "auth_permission" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE INDEX "auth_user_user_permissions_permission_id_1fbb5f2c" ON "auth_user_user_permissions" ("permission_id");
CREATE INDEX "auth_user_user_permissions_user_id_a95ead1b" ON "auth_user_user_permissions" ("user_id");
CREATE UNIQUE INDEX "auth_user_user_permissions_user_id_permission_id_14a6b632_uniq" ON "auth_user_user_permissions" ("user_id", "permission_id");

CREATE TABLE "conf_serv_access_rule" ("id" char(32) NOT NULL PRIMARY KEY, "role" varchar(20) NOT NULL, "resource" varchar(30) NOT NULL, "action" varchar(20) NOT NULL, "is_allowed" bool NOT NULL, "conditions" text NOT NULL CHECK ((JSON_VALID("conditions") OR "conditions" IS NULL)), "created_at" datetime NOT NULL);
CREATE UNIQUE INDEX "conf_serv_access_rule_role_resource_action_d3dffcb9_uniq" ON "conf_serv_access_rule" ("role", "resource", "action");

CREATE TABLE "conf_serv_audit_log" ("id" char(32) NOT NULL PRIMARY KEY, "action" varchar(100) NOT NULL, "field_name" varchar(200) NOT NULL, "old_value" text NOT NULL, "new_value" text NOT NULL, "changed_by" varchar(300) NOT NULL, "change_source" varchar(20) NOT NULL, "notes" text NOT NULL, "ip_address" char(39) NULL, "created_at" datetime NOT NULL, "event_id" char(32) NOT NULL REFERENCES "conf_serv_event" ("id") DEFERRABLE INITIALLY DEFERRED, "submission_id" char(32) NULL REFERENCES "conf_serv_submission" ("id") DEFERRABLE INITIALLY DEFERRED, "change_reason" text NOT NULL, "reference_email_id" char(32) NULL REFERENCES "conf_serv_inbound_email" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE INDEX "conf_serv_a_change__831e00_idx" ON "conf_serv_audit_log" ("change_source");
CREATE INDEX "conf_serv_a_event_i_2b05b1_idx" ON "conf_serv_audit_log" ("event_id", "created_at" DESC);
CREATE INDEX "conf_serv_a_submiss_f095a7_idx" ON "conf_serv_audit_log" ("submission_id");
CREATE INDEX "conf_serv_audit_log_event_id_b2d854e0" ON "conf_serv_audit_log" ("event_id");
CREATE INDEX "conf_serv_audit_log_reference_email_id_fd037780" ON "conf_serv_audit_log" ("reference_email_id");
CREATE INDEX "conf_serv_audit_log_submission_id_bc35e30b" ON "conf_serv_audit_log" ("submission_id");

CREATE TABLE "conf_serv_av_selection" ("id" char(32) NOT NULL PRIMARY KEY, "equipment_code" varchar(100) NOT NULL, "equipment_name" varchar(300) NOT NULL, "quantity" integer unsigned NOT NULL CHECK ("quantity" >= 0), "notes" text NOT NULL, "created_at" datetime NOT NULL, "submission_id" char(32) NOT NULL REFERENCES "conf_serv_submission" ("id") DEFERRABLE INITIALLY DEFERRED, "rich_description" text NOT NULL, "routing" varchar(100) NOT NULL, "sold_by_unit" varchar(50) NOT NULL, "unit_price" decimal NULL, "vendor_name" varchar(200) NOT NULL);
CREATE INDEX "conf_serv_a_submiss_9945f4_idx" ON "conf_serv_av_selection" ("submission_id");
CREATE INDEX "conf_serv_av_selection_submission_id_9f1c40ba" ON "conf_serv_av_selection" ("submission_id");

CREATE TABLE "conf_serv_email_log" ("id" char(32) NOT NULL PRIMARY KEY, "direction" varchar(10) NOT NULL, "email_type" varchar(30) NOT NULL, "status" varchar(20) NOT NULL, "from_address" varchar(254) NOT NULL, "to_address" varchar(254) NOT NULL, "subject" varchar(1000) NOT NULL, "body_preview" text NOT NULL, "sent_at" datetime NULL, "received_at" datetime NULL, "created_at" datetime NOT NULL, "event_id" char(32) NOT NULL REFERENCES "conf_serv_event" ("id") DEFERRABLE INITIALLY DEFERRED, "inbound_email_id" char(32) NULL REFERENCES "conf_serv_inbound_email" ("id") DEFERRABLE INITIALLY DEFERRED, "submission_id" char(32) NULL REFERENCES "conf_serv_submission" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE INDEX "conf_serv_e_directi_b01666_idx" ON "conf_serv_email_log" ("direction");
CREATE INDEX "conf_serv_e_event_i_4d00f2_idx" ON "conf_serv_email_log" ("event_id", "created_at" DESC);
CREATE INDEX "conf_serv_email_log_event_id_765f8d3f" ON "conf_serv_email_log" ("event_id");
CREATE INDEX "conf_serv_email_log_inbound_email_id_8b8241a7" ON "conf_serv_email_log" ("inbound_email_id");
CREATE INDEX "conf_serv_email_log_submission_id_e333be76" ON "conf_serv_email_log" ("submission_id");

CREATE TABLE "conf_serv_event" ("id" char(32) NOT NULL PRIMARY KEY, "delphi_booking_id" varchar(100) NOT NULL, "delphi_account_id" varchar(100) NOT NULL, "event_name" varchar(500) NOT NULL, "event_date" date NOT NULL, "start_time" time NOT NULL, "end_time" time NOT NULL, "event_classification" varchar(200) NOT NULL, "function_room" varchar(300) NOT NULL, "agreed_attendance" integer unsigned NOT NULL CHECK ("agreed_attendance" >= 0), "guaranteed_attendance" integer unsigned NOT NULL CHECK ("guaranteed_attendance" >= 0), "function_room_rental" decimal NOT NULL, "fb_minimum" decimal NOT NULL, "contracted_meal_type" varchar(50) NOT NULL, "hotel_name" varchar(300) NOT NULL, "hotel_code" varchar(50) NOT NULL, "client_name" varchar(300) NOT NULL, "client_email" varchar(254) NOT NULL, "client_phone" varchar(50) NOT NULL, "client_company" varchar(300) NOT NULL, "onsite_contact_name" varchar(300) NOT NULL, "onsite_contact_email" varchar(254) NOT NULL, "status" varchar(20) NOT NULL, "created_at" datetime NOT NULL, "updated_at" datetime NOT NULL, "parent_event_id" char(32) NULL REFERENCES "conf_serv_event" ("id") DEFERRABLE INITIALLY DEFERRED, "property_id" char(32) NULL REFERENCES "conf_serv_property" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE INDEX "conf_serv_e_client__6d8ceb_idx" ON "conf_serv_event" ("client_email");
CREATE INDEX "conf_serv_e_delphi__a115fa_idx" ON "conf_serv_event" ("delphi_booking_id");
CREATE INDEX "conf_serv_e_event_d_f14762_idx" ON "conf_serv_event" ("event_date");
CREATE INDEX "conf_serv_e_hotel_c_25b23b_idx" ON "conf_serv_event" ("hotel_code");
CREATE INDEX "conf_serv_e_status_22a4f4_idx" ON "conf_serv_event" ("status");
CREATE INDEX "conf_serv_event_parent_event_id_f4fbc1e3" ON "conf_serv_event" ("parent_event_id");
CREATE INDEX "conf_serv_event_property_id_a04bb36c" ON "conf_serv_event" ("property_id");

CREATE TABLE "conf_serv_field_approval" ("id" char(32) NOT NULL PRIMARY KEY, "field_name" varchar(200) NOT NULL, "field_value" text NOT NULL, "decision" varchar(20) NOT NULL, "reviewer_notes" text NOT NULL, "reviewed_by" varchar(300) NOT NULL, "reviewed_at" datetime NULL, "created_at" datetime NOT NULL, "updated_at" datetime NOT NULL, "submission_id" char(32) NOT NULL REFERENCES "conf_serv_submission" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE INDEX "conf_serv_f_decisio_c83212_idx" ON "conf_serv_field_approval" ("decision");
CREATE INDEX "conf_serv_f_submiss_daea99_idx" ON "conf_serv_field_approval" ("submission_id", "field_name");
CREATE INDEX "conf_serv_field_approval_submission_id_894f05ca" ON "conf_serv_field_approval" ("submission_id");

CREATE TABLE "conf_serv_field_ownership" ("id" char(32) NOT NULL PRIMARY KEY, "field" varchar(200) NOT NULL UNIQUE, "label" varchar(300) NOT NULL, "owner" varchar(20) NOT NULL, "section" varchar(100) NOT NULL);

CREATE TABLE "conf_serv_hotel_branding" ("id" char(32) NOT NULL PRIMARY KEY, "hotel_code" varchar(50) NOT NULL UNIQUE, "hotel_name" varchar(300) NOT NULL, "logo_url" varchar(2000) NOT NULL, "primary_color" varchar(7) NOT NULL, "secondary_color" varchar(7) NOT NULL, "email_template" text NOT NULL, "email_from_name" varchar(300) NOT NULL, "email_from_address" varchar(254) NOT NULL, "menu_pdf_url" varchar(2000) NOT NULL, "cs_director" varchar(300) NOT NULL, "cs_manager" varchar(300) NOT NULL, "created_at" datetime NOT NULL, "updated_at" datetime NOT NULL, "property_id" char(32) NULL UNIQUE REFERENCES "conf_serv_property" ("id") DEFERRABLE INITIALLY DEFERRED);

CREATE TABLE "conf_serv_hotel_menu" ("id" char(32) NOT NULL PRIMARY KEY, "hotel_code" varchar(50) NOT NULL, "menu_item_code" varchar(100) NOT NULL, "menu_item_name" varchar(300) NOT NULL, "menu_category" varchar(100) NOT NULL, "description" text NOT NULL, "price" decimal NOT NULL, "is_active" bool NOT NULL, "last_synced_at" datetime NOT NULL, "created_at" datetime NOT NULL, "property_id" char(32) NULL REFERENCES "conf_serv_property" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE INDEX "conf_serv_h_hotel_c_b6ca1e_idx" ON "conf_serv_hotel_menu" ("hotel_code", "is_active");
CREATE INDEX "conf_serv_h_menu_ca_b2849e_idx" ON "conf_serv_hotel_menu" ("menu_category");
CREATE INDEX "conf_serv_hotel_menu_hotel_code_5aba1712" ON "conf_serv_hotel_menu" ("hotel_code");
CREATE UNIQUE INDEX "conf_serv_hotel_menu_hotel_code_menu_item_code_a5d8d1b5_uniq" ON "conf_serv_hotel_menu" ("hotel_code", "menu_item_code");
CREATE INDEX "conf_serv_hotel_menu_property_id_2c4b891b" ON "conf_serv_hotel_menu" ("property_id");

CREATE TABLE "conf_serv_inbound_email" ("id" char(32) NOT NULL PRIMARY KEY, "graph_message_id" varchar(500) NOT NULL UNIQUE, "from_address" varchar(254) NOT NULL, "subject" varchar(1000) NOT NULL, "body_preview" text NOT NULL, "received_at" datetime NOT NULL, "processed_at" datetime NOT NULL, "extraction_status" varchar(20) NOT NULL, "extracted_data" text NOT NULL CHECK ((JSON_VALID("extracted_data") OR "extracted_data" IS NULL)), "event_id" char(32) NULL REFERENCES "conf_serv_event" ("id") DEFERRABLE INITIALLY DEFERRED, "submission_id" char(32) NULL REFERENCES "conf_serv_submission" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE INDEX "conf_serv_i_extract_0856d1_idx" ON "conf_serv_inbound_email" ("extraction_status");
CREATE INDEX "conf_serv_i_from_ad_144b4b_idx" ON "conf_serv_inbound_email" ("from_address");
CREATE INDEX "conf_serv_i_receive_6d2c2b_idx" ON "conf_serv_inbound_email" ("received_at" DESC);
CREATE INDEX "conf_serv_inbound_email_event_id_386163be" ON "conf_serv_inbound_email" ("event_id");
CREATE INDEX "conf_serv_inbound_email_submission_id_143650b5" ON "conf_serv_inbound_email" ("submission_id");

CREATE TABLE "conf_serv_internal_user" ("id" char(32) NOT NULL PRIMARY KEY, "email" varchar(254) NOT NULL UNIQUE, "display_name" varchar(200) NOT NULL, "role" varchar(20) NOT NULL, "is_active" bool NOT NULL, "last_login_at" datetime NULL, "notes" text NOT NULL, "created_at" datetime NOT NULL, "updated_at" datetime NOT NULL);

CREATE TABLE "conf_serv_internal_user_properties" ("id" integer NOT NULL PRIMARY KEY AUTOINCREMENT, "confservinternaluser_id" char(32) NOT NULL REFERENCES "conf_serv_internal_user" ("id") DEFERRABLE INITIALLY DEFERRED, "confservproperty_id" char(32) NOT NULL REFERENCES "conf_serv_property" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE UNIQUE INDEX "conf_serv_internal_user_properties_confservinternaluser_id_confservproperty_id_64b69366_uniq" ON "conf_serv_internal_user_properties" ("confservinternaluser_id", "confservproperty_id");
CREATE INDEX "conf_serv_internal_user_properties_confservinternaluser_id_f642b1b7" ON "conf_serv_internal_user_properties" ("confservinternaluser_id");
CREATE INDEX "conf_serv_internal_user_properties_confservproperty_id_cb67b88b" ON "conf_serv_internal_user_properties" ("confservproperty_id");

CREATE TABLE "conf_serv_job" ("id" char(32) NOT NULL PRIMARY KEY, "event_name" varchar(500) NOT NULL, "client_name" varchar(300) NOT NULL, "client_email" varchar(254) NOT NULL, "hotel_code" varchar(50) NOT NULL, "hotel_name" varchar(300) NOT NULL, "status" varchar(30) NOT NULL, "priority" varchar(10) NOT NULL, "assigned_to" varchar(300) NULL, "current_step" varchar(500) NOT NULL, "error_count" integer unsigned NOT NULL CHECK ("error_count" >= 0), "warning_count" integer unsigned NOT NULL CHECK ("warning_count" >= 0), "log_count" integer unsigned NOT NULL CHECK ("log_count" >= 0), "last_activity" datetime NOT NULL, "metadata" text NOT NULL CHECK ((JSON_VALID("metadata") OR "metadata" IS NULL)), "created_at" datetime NOT NULL, "updated_at" datetime NOT NULL, "completed_at" datetime NULL, "event_id" char(32) NOT NULL UNIQUE REFERENCES "conf_serv_event" ("id") DEFERRABLE INITIALLY DEFERRED, "submission_id" char(32) NULL REFERENCES "conf_serv_submission" ("id") DEFERRABLE INITIALLY DEFERRED, "blob_base_path" varchar(500) NOT NULL, "property_id" char(32) NULL REFERENCES "conf_serv_property" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE INDEX "conf_serv_j_hotel_c_edb285_idx" ON "conf_serv_job" ("hotel_code");
CREATE INDEX "conf_serv_j_last_ac_361aa4_idx" ON "conf_serv_job" ("last_activity" DESC);
CREATE INDEX "conf_serv_j_priorit_61ab61_idx" ON "conf_serv_job" ("priority");
CREATE INDEX "conf_serv_j_status_35967c_idx" ON "conf_serv_job" ("status");
CREATE INDEX "conf_serv_job_property_id_0f9b0d89" ON "conf_serv_job" ("property_id");
CREATE INDEX "conf_serv_job_submission_id_bf147d05" ON "conf_serv_job" ("submission_id");

CREATE TABLE "conf_serv_job_log" ("id" char(32) NOT NULL PRIMARY KEY, "action" varchar(50) NOT NULL, "level" varchar(10) NOT NULL, "actor" varchar(300) NOT NULL, "actor_role" varchar(20) NOT NULL, "summary" varchar(1000) NOT NULL, "details" text NOT NULL, "metadata" text NOT NULL CHECK ((JSON_VALID("metadata") OR "metadata" IS NULL)), "status_before" varchar(30) NOT NULL, "status_after" varchar(30) NOT NULL, "is_error" bool NOT NULL, "is_resolved" bool NOT NULL, "resolution_notes" text NOT NULL, "resolved_by" varchar(300) NOT NULL, "resolved_at" datetime NULL, "related_entity_type" varchar(50) NOT NULL, "related_entity_id" varchar(100) NOT NULL, "can_retry" bool NOT NULL, "retry_action" varchar(50) NOT NULL, "created_at" datetime NOT NULL, "job_id" char(32) NOT NULL REFERENCES "conf_serv_job" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE INDEX "conf_serv_j_action_05de4a_idx" ON "conf_serv_job_log" ("action");
CREATE INDEX "conf_serv_j_is_erro_8e6260_idx" ON "conf_serv_job_log" ("is_error", "is_resolved");
CREATE INDEX "conf_serv_j_job_id_a48c1d_idx" ON "conf_serv_job_log" ("job_id", "created_at" DESC);
CREATE INDEX "conf_serv_j_level_335d48_idx" ON "conf_serv_job_log" ("level");
CREATE INDEX "conf_serv_job_log_job_id_791fc0be" ON "conf_serv_job_log" ("job_id");

CREATE TABLE "conf_serv_menu_selection" ("id" char(32) NOT NULL PRIMARY KEY, "menu_item_code" varchar(100) NOT NULL, "menu_item_name" varchar(300) NOT NULL, "menu_category" varchar(100) NOT NULL, "quantity" integer unsigned NOT NULL CHECK ("quantity" >= 0), "notes" text NOT NULL, "created_at" datetime NOT NULL, "submission_id" char(32) NOT NULL REFERENCES "conf_serv_submission" ("id") DEFERRABLE INITIALLY DEFERRED, "beo_section" varchar(50) NOT NULL, "item_type" varchar(50) NOT NULL, "quantity_breakdown" varchar(200) NOT NULL, "revenue_classification" varchar(50) NOT NULL, "rich_description" text NOT NULL, "serving_unit" varchar(100) NOT NULL, "sold_by_unit" varchar(50) NOT NULL, "unit_price" decimal NULL);
CREATE INDEX "conf_serv_m_submiss_51e9a7_idx" ON "conf_serv_menu_selection" ("submission_id");
CREATE INDEX "conf_serv_menu_selection_submission_id_551ff87b" ON "conf_serv_menu_selection" ("submission_id");

CREATE TABLE "conf_serv_portal_link" ("id" char(32) NOT NULL PRIMARY KEY, "token" varchar(255) NOT NULL UNIQUE, "created_at" datetime NOT NULL, "sent_at" datetime NULL, "first_opened_at" datetime NULL, "last_accessed_at" datetime NULL, "expires_at" datetime NOT NULL, "is_active" bool NOT NULL, "access_count" integer unsigned NOT NULL CHECK ("access_count" >= 0), "email_sent_to" varchar(254) NOT NULL, "reminder_count" integer unsigned NOT NULL CHECK ("reminder_count" >= 0), "last_reminder_sent_at" datetime NULL, "event_id" char(32) NOT NULL REFERENCES "conf_serv_event" ("id") DEFERRABLE INITIALLY DEFERRED, "max_uses" integer unsigned NOT NULL CHECK ("max_uses" >= 0));
CREATE INDEX "conf_serv_p_event_i_c37e85_idx" ON "conf_serv_portal_link" ("event_id");
CREATE INDEX "conf_serv_p_expires_f1db2e_idx" ON "conf_serv_portal_link" ("expires_at");
CREATE INDEX "conf_serv_p_token_5e7807_idx" ON "conf_serv_portal_link" ("token");
CREATE INDEX "conf_serv_portal_link_event_id_89e6aeed" ON "conf_serv_portal_link" ("event_id");

CREATE TABLE "conf_serv_property" ("id" char(32) NOT NULL PRIMARY KEY, "hotel_code" varchar(20) NOT NULL UNIQUE, "hotel_name" varchar(200) NOT NULL, "address" text NOT NULL, "city" varchar(100) NOT NULL, "state" varchar(50) NOT NULL, "timezone" varchar(50) NOT NULL, "is_active" bool NOT NULL, "delphi_property_id" varchar(100) NOT NULL, "contact_email" varchar(254) NOT NULL, "contact_phone" varchar(30) NOT NULL, "cs_director" varchar(100) NOT NULL, "cs_manager" varchar(100) NOT NULL, "created_at" datetime NOT NULL, "updated_at" datetime NOT NULL, "region_id" char(32) NULL REFERENCES "conf_serv_region" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE INDEX "conf_serv_property_region_id_af960705" ON "conf_serv_property" ("region_id");

CREATE TABLE "conf_serv_region" ("id" char(32) NOT NULL PRIMARY KEY, "name" varchar(100) NOT NULL, "code" varchar(20) NOT NULL UNIQUE, "description" text NOT NULL, "is_active" bool NOT NULL, "created_at" datetime NOT NULL, "updated_at" datetime NOT NULL);

CREATE TABLE "conf_serv_revision" ("id" char(32) NOT NULL PRIMARY KEY, "revision_number" integer unsigned NOT NULL CHECK ("revision_number" >= 0), "changed_fields" text NOT NULL CHECK ((JSON_VALID("changed_fields") OR "changed_fields" IS NULL)), "changed_by" varchar(300) NOT NULL, "change_source" varchar(20) NOT NULL, "notes" text NOT NULL, "created_at" datetime NOT NULL, "submission_id" char(32) NOT NULL REFERENCES "conf_serv_submission" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE INDEX "conf_serv_r_submiss_a8fbb0_idx" ON "conf_serv_revision" ("submission_id", "revision_number");
CREATE INDEX "conf_serv_revision_submission_id_a6212bec" ON "conf_serv_revision" ("submission_id");

CREATE TABLE "conf_serv_service_health" ("id" char(32) NOT NULL PRIMARY KEY, "service_name" varchar(30) NOT NULL UNIQUE, "status" varchar(20) NOT NULL, "last_check_at" datetime NULL, "response_time_ms" integer NULL, "error_message" text NOT NULL, "metadata" text NOT NULL CHECK ((JSON_VALID("metadata") OR "metadata" IS NULL)), "consecutive_failures" integer NOT NULL);

CREATE TABLE "conf_serv_setup_selection" ("id" char(32) NOT NULL PRIMARY KEY, "setup_type" varchar(100) NOT NULL, "setup_name" varchar(300) NOT NULL, "capacity" integer unsigned NOT NULL CHECK ("capacity" >= 0), "notes" text NOT NULL, "created_at" datetime NOT NULL, "submission_id" char(32) NOT NULL REFERENCES "conf_serv_submission" ("id") DEFERRABLE INITIALLY DEFERRED, "item_type" varchar(50) NOT NULL, "rich_description" text NOT NULL, "sold_by_unit" varchar(50) NOT NULL, "unit_price" decimal NULL);
CREATE INDEX "conf_serv_s_submiss_c25883_idx" ON "conf_serv_setup_selection" ("submission_id");
CREATE INDEX "conf_serv_setup_selection_submission_id_c1702bb6" ON "conf_serv_setup_selection" ("submission_id");

CREATE TABLE "conf_serv_submission" ("id" char(32) NOT NULL PRIMARY KEY, "status" varchar(30) NOT NULL, "revision_number" integer unsigned NOT NULL CHECK ("revision_number" >= 0), "input_method" varchar(20) NOT NULL, "room_setup" text NOT NULL CHECK ((JSON_VALID("room_setup") OR "room_setup" IS NULL)), "room_setup_notes" text NOT NULL, "catering_menu_items" text NOT NULL CHECK ((JSON_VALID("catering_menu_items") OR "catering_menu_items" IS NULL)), "catering_notes" text NOT NULL, "dietary_requirements" text NOT NULL, "beverage_selections" text NOT NULL CHECK ((JSON_VALID("beverage_selections") OR "beverage_selections" IS NULL)), "beverage_notes" text NOT NULL, "av_selections" text NOT NULL CHECK ((JSON_VALID("av_selections") OR "av_selections" IS NULL)), "av_notes" text NOT NULL, "misc_items" text NOT NULL CHECK ((JSON_VALID("misc_items") OR "misc_items" IS NULL)), "misc_notes" text NOT NULL, "guaranteed_count" integer unsigned NOT NULL CHECK ("guaranteed_count" >= 0), "onsite_contact_name" varchar(300) NOT NULL, "onsite_contact_email" varchar(254) NOT NULL, "general_notes" text NOT NULL, "submitted_by" varchar(300) NOT NULL, "submitted_at" datetime NULL, "reviewed_by" varchar(300) NOT NULL, "reviewed_at" datetime NULL, "created_at" datetime NOT NULL, "updated_at" datetime NOT NULL, "event_id" char(32) NOT NULL REFERENCES "conf_serv_event" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE INDEX "conf_serv_s_event_i_608cef_idx" ON "conf_serv_submission" ("event_id", "revision_number");
CREATE INDEX "conf_serv_s_status_b9e4e7_idx" ON "conf_serv_submission" ("status");
CREATE INDEX "conf_serv_submission_event_id_aa480c58" ON "conf_serv_submission" ("event_id");

CREATE TABLE "conf_serv_system_config" ("id" char(32) NOT NULL PRIMARY KEY, "key" varchar(100) NOT NULL UNIQUE, "value" text NOT NULL, "value_type" varchar(20) NOT NULL, "category" varchar(30) NOT NULL, "description" text NOT NULL, "is_sensitive" bool NOT NULL, "updated_by" varchar(200) NOT NULL, "updated_at" datetime NOT NULL, "created_at" datetime NOT NULL);

CREATE TABLE "conf_serv_uploaded_document" ("id" char(32) NOT NULL PRIMARY KEY, "file_name" varchar(500) NOT NULL, "file_type" varchar(50) NOT NULL, "file_size" integer unsigned NOT NULL CHECK ("file_size" >= 0), "file_url" varchar(2000) NOT NULL, "extraction_status" varchar(20) NOT NULL, "extracted_data" text NOT NULL CHECK ((JSON_VALID("extracted_data") OR "extracted_data" IS NULL)), "extraction_errors" text NOT NULL, "uploaded_at" datetime NOT NULL, "processed_at" datetime NULL, "submission_id" char(32) NOT NULL REFERENCES "conf_serv_submission" ("id") DEFERRABLE INITIALLY DEFERRED);
CREATE INDEX "conf_serv_uploaded_document_submission_id_96d3d369" ON "conf_serv_uploaded_document" ("submission_id");

CREATE TABLE "django_admin_log" ("id" integer NOT NULL PRIMARY KEY AUTOINCREMENT, "object_id" text NULL, "object_repr" varchar(200) NOT NULL, "action_flag" smallint unsigned NOT NULL CHECK ("action_flag" >= 0), "change_message" text NOT NULL, "content_type_id" integer NULL REFERENCES "django_content_type" ("id") DEFERRABLE INITIALLY DEFERRED, "user_id" integer NOT NULL REFERENCES "auth_user" ("id") DEFERRABLE INITIALLY DEFERRED, "action_time" datetime NOT NULL);
CREATE INDEX "django_admin_log_content_type_id_c4bce8eb" ON "django_admin_log" ("content_type_id");
CREATE INDEX "django_admin_log_user_id_c564eba6" ON "django_admin_log" ("user_id");

CREATE TABLE "django_content_type" ("id" integer NOT NULL PRIMARY KEY AUTOINCREMENT, "app_label" varchar(100) NOT NULL, "model" varchar(100) NOT NULL);
CREATE UNIQUE INDEX "django_content_type_app_label_model_76bd3d3b_uniq" ON "django_content_type" ("app_label", "model");

CREATE TABLE "django_migrations" ("id" integer NOT NULL PRIMARY KEY AUTOINCREMENT, "app" varchar(255) NOT NULL, "name" varchar(255) NOT NULL, "applied" datetime NOT NULL);

CREATE TABLE "django_session" ("session_key" varchar(40) NOT NULL PRIMARY KEY, "session_data" text NOT NULL, "expire_date" datetime NOT NULL);
CREATE INDEX "django_session_expire_date_a5c62663" ON "django_session" ("expire_date");

CREATE TABLE sqlite_sequence(name,seq);
