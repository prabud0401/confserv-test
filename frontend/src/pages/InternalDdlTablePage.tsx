import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import DdlTableManager from '@/features/internal/ddl/DdlTableManager';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';

const SLUG_OK = /^[a-z][a-z0-9_]*$/;

const InternalDdlTablePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { basePath } = useStaffPrefix();
  if (!slug || !SLUG_OK.test(slug)) {
    return <Navigate to={`${basePath}/users`} replace />;
  }
  return <DdlTableManager slug={slug} />;
};

export default InternalDdlTablePage;
