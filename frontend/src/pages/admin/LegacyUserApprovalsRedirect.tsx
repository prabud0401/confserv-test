import React from 'react';
import { Navigate, useParams } from 'react-router-dom';

/** Legacy `/settings/user-approvals` → `/user-approvals`. */
const LegacyUserApprovalsRedirect: React.FC = () => {
  const { prefix, externalUserId } = useParams<{ prefix: string; externalUserId?: string }>();
  const base = `/${prefix || 'cs'}/user-approvals`;
  const target = externalUserId ? `${base}/${externalUserId}` : base;
  return <Navigate to={target} replace />;
};

export default LegacyUserApprovalsRedirect;
