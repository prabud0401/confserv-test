-- Top-level workspace permissions for /confserv hub (Workspaces category)
MERGE [confserv].[cs_portal_permission] AS t
USING (VALUES
    (N'workspace.client', N'Client Portal', N'Customer BEO portal workspace', N'Workspaces', 1),
    (N'workspace.cs', N'Conference Services', N'CS operator workspace (/cs)', N'Workspaces', 2),
    (N'workspace.manage', N'Management', N'Internal tools workspace (/manage)', N'Workspaces', 3)
) AS s ([key], label, description, category, sort_order)
ON t.[key] = s.[key]
WHEN MATCHED THEN
    UPDATE SET label = s.label, description = s.description, category = s.category, sort_order = s.sort_order
WHEN NOT MATCHED THEN
    INSERT ([key], label, description, category, sort_order)
    VALUES (s.[key], s.label, s.description, s.category, s.sort_order);
GO

-- Grant new workspace permissions to admin role (id 1) if present
INSERT INTO [confserv].[cs_portal_role_permission] (portal_role_id, permission_id)
SELECT 1, p.permission_id
FROM [confserv].[cs_portal_permission] p
WHERE p.[key] LIKE N'workspace.%'
  AND EXISTS (SELECT 1 FROM [confserv].[cs_portal_role] r WHERE r.portal_role_id = 1)
  AND NOT EXISTS (
    SELECT 1 FROM [confserv].[cs_portal_role_permission] rp
    WHERE rp.portal_role_id = 1 AND rp.permission_id = p.permission_id
  );
GO
