import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import ExternalUserReviewPanel from '@/features/externalUsers/ExternalUserReviewPanel';
import ExternalUsersTableView from '@/features/externalUsers/ExternalUsersTableView';
import { userApprovalsDetailPath, userApprovalsListPath } from '@/features/externalUsers/paths';
import { useExternalUserPropertyScope } from '@/features/externalUsers/useExternalUserPropertyScope';
import { useStaffContext } from '@/hooks/useStaffContext';

const UserApprovalsPage: React.FC = () => {
  const { basePath, canReviewExternalUsers } = useStaffContext();
  const params = useParams();
  const rawId = params.externalUserId;
  const externalUserId = rawId ? Number(rawId) : null;
  const propertyId = useExternalUserPropertyScope();

  if (!canReviewExternalUsers) {
    return <Navigate to={`${basePath}/settings/profile`} replace />;
  }

  if (rawId && !Number.isFinite(externalUserId)) {
    return <Navigate to={userApprovalsListPath(basePath)} replace />;
  }

  const showDetail = externalUserId != null && Number.isFinite(externalUserId);

  if (showDetail) {
    return (
      <ExternalUserReviewPanel
        prefix={basePath}
        externalUserId={externalUserId}
        propertyId={propertyId}
        listPath={userApprovalsListPath(basePath)}
        listLabel="CS"
        expectedUserKind="staff_owner"
      />
    );
  }

  return (
    <ExternalUsersTableView
      userKind="staff_owner"
      detailPath={(id) => userApprovalsDetailPath(basePath, id)}
      rowLabel="users"
      navigateWhen={(row) => row.approval_status === 'pending'}
      emptyPending="No pending Delphi users for your properties."
      emptyOther={(status) => `No ${status === 'all' ? '' : `${status} `}users found.`}
    />
  );
};

export default UserApprovalsPage;
