-- Portal permissions for Settings → User approvals (CS + Manage)

DECLARE @perms TABLE (k NVARCHAR(80), lbl NVARCHAR(120), descr NVARCHAR(300), cat NVARCHAR(40), ord INT);
INSERT @perms VALUES
    (N'cs.user_approvals', N'User approvals', N'Review and approve Delphi users pending portal access', N'Conference Services', 41),
    (N'manage.user_approvals', N'User approvals', N'Review and approve Delphi users pending portal access', N'Management', 151);

INSERT INTO [confserv].[cs_portal_permission] ([key], label, description, category, sort_order)
SELECT p.k, p.lbl, p.descr, p.cat, p.ord
FROM @perms p
WHERE NOT EXISTS (SELECT 1 FROM [confserv].[cs_portal_permission] x WHERE x.[key] = p.k);
GO
