-- EM-2: Portal permission for CS → Clients page + grant to all existing roles

DECLARE @perms TABLE (k NVARCHAR(80), lbl NVARCHAR(120), descr NVARCHAR(300), cat NVARCHAR(40), ord INT);
INSERT @perms VALUES
    (N'cs.clients', N'Clients', N'Manage client contacts and portal invitations', N'Conference Services', 42);

INSERT INTO [confserv].[cs_portal_permission] ([key], label, description, category, sort_order)
SELECT p.k, p.lbl, p.descr, p.cat, p.ord
FROM @perms p
WHERE NOT EXISTS (SELECT 1 FROM [confserv].[cs_portal_permission] x WHERE x.[key] = p.k);
GO

-- Grant cs.clients to every existing role (mirrors seed_super_user_role pattern)
INSERT INTO [confserv].[cs_portal_role_permission] (portal_role_id, permission_id)
SELECT r.portal_role_id, p.permission_id
FROM [confserv].[cs_portal_role] r
CROSS JOIN [confserv].[cs_portal_permission] p
WHERE p.[key] = N'cs.clients'
  AND NOT EXISTS (
      SELECT 1 FROM [confserv].[cs_portal_role_permission] rp
      WHERE rp.portal_role_id = r.portal_role_id AND rp.permission_id = p.permission_id
  );
GO
