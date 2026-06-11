-- Create super-user role with all permissions, assign to prabudevau@blueoceansp.ai

-- 1. Insert super-user role if not exists
IF NOT EXISTS (SELECT 1 FROM [confserv].[cs_portal_role] WHERE url_prefix = N'super-user')
BEGIN
    INSERT INTO [confserv].[cs_portal_role]
        ([name], [description], [landing_permission_key], [url_prefix], [created_at], [is_system])
    VALUES
        (N'super-user', N'Full access to all components', N'cs.bookings', N'super-user', SYSUTCDATETIME(), 1);
END
GO

-- 2. Grant ALL permissions to super-user role
DECLARE @su_id INT = (SELECT portal_role_id FROM [confserv].[cs_portal_role] WHERE url_prefix = N'super-user');

INSERT INTO [confserv].[cs_portal_role_permission] (portal_role_id, permission_id)
SELECT @su_id, p.permission_id
FROM [confserv].[cs_portal_permission] p
WHERE NOT EXISTS (
    SELECT 1 FROM [confserv].[cs_portal_role_permission] rp
    WHERE rp.portal_role_id = @su_id AND rp.permission_id = p.permission_id
);
GO

-- 3. Assign prabudevau@blueoceansp.ai to super-user role
DECLARE @su_id2 INT = (SELECT portal_role_id FROM [confserv].[cs_portal_role] WHERE url_prefix = N'super-user');

UPDATE [confserv].[cs_portal_user_access]
SET portal_role_id = @su_id2
WHERE LOWER(email) = N'prabudevau@blueoceansp.ai';
GO
