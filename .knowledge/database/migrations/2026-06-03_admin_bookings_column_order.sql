-- T1-POLISH: refresh admin.bookings default column order / visibility (existing DBs).
-- Run after deploy; IF NOT EXISTS seed does not update existing rows.

UPDATE c
SET
    c.default_order = v.default_order,
    c.default_visible = v.default_visible
FROM [confserv].[confserv_table_view_column] c
INNER JOIN [confserv].[confserv_table_view] v0 ON v0.id = c.view_id
INNER JOIN (
    VALUES
        (N'arrival_date', 10, 1),
        (N'departure_date', 20, 1),
        (N'booking_name', 30, 1),
        (N'property_name', 35, 1),
        (N'id', 40, 0),
        (N'salesforce_id', 45, 0),
        (N'mirror_property_id', 50, 0),
        (N'account_name', 60, 1),
        (N'account_salesforce_id', 65, 0),
        (N'custom_booking_status_name', 70, 1),
        (N'portal_initiated', 75, 1),
        (N'status_reason_name', 80, 0),
        (N'revenue_type', 85, 0),
        (N'nisc_master_acct', 90, 0),
        (N'nisc_billing_method', 95, 0),
        (N'is_tax_exempt', 100, 0),
        (N'event_count', 110, 1),
        (N'forecast_roomnights_total', 120, 1),
        (N'forecast_revenue_total', 130, 1),
        (N'guaranteed_max_attendance', 140, 1),
        (N'booking_contact_name', 150, 1),
        (N'booking_contact_email', 160, 1),
        (N'booking_contact_phone', 170, 0),
        (N'owning_user_name', 240, 1),
        (N'created_at', 260, 0),
        (N'updated_at', 270, 0)
) AS v(column_key, default_order, default_visible)
    ON c.column_key = v.column_key
WHERE v0.view_key = N'admin.bookings';

-- Insert portal_initiated if missing (virtual column).
IF NOT EXISTS (
    SELECT 1
    FROM [confserv].[confserv_table_view_column] c
    INNER JOIN [confserv].[confserv_table_view] v ON v.id = c.view_id
    WHERE v.view_key = N'admin.bookings' AND c.column_key = N'portal_initiated'
)
INSERT INTO [confserv].[confserv_table_view_column]
    (view_id, column_key, label, default_visible, default_order, is_sortable, is_locked, is_virtual, format_hint)
SELECT v.id, N'portal_initiated', N'Initiated', 1, 75, 1, 0, 1, NULL
FROM [confserv].[confserv_table_view] v WHERE v.view_key = N'admin.bookings';
