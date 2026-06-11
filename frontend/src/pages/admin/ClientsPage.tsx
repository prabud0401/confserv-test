import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import ExternalUserReviewPanel from '@/features/externalUsers/ExternalUserReviewPanel';
import ExternalUsersTableView from '@/features/externalUsers/ExternalUsersTableView';
import { clientsDetailPath, clientsListPath } from '@/features/externalUsers/paths';
import { useStaffContext } from '@/hooks/useStaffContext';

const ClientsPage: React.FC = () => {
  const { basePath, canViewClients } = useStaffContext();
  const params = useParams();
  const rawId = params.externalUserId;
  const externalUserId = rawId ? Number(rawId) : null;

  if (!canViewClients) {
    return <Navigate to={`${basePath}/settings/profile`} replace />;
  }

  if (rawId && !Number.isFinite(externalUserId)) {
    return <Navigate to={clientsListPath(basePath)} replace />;
  }

  const showDetail = externalUserId != null && Number.isFinite(externalUserId);

  if (showDetail) {
    return (
      <ExternalUserReviewPanel
        prefix={basePath}
        externalUserId={externalUserId}
        listPath={clientsListPath(basePath)}
        listLabel="Clients"
        expectedUserKind="client_contact"
      />
    );
  }

  return (
    <ExternalUsersTableView
      userKind="client_contact"
      detailPath={(id) => clientsDetailPath(basePath, id)}
      rowLabel="client contacts"
      navigateWhen={(row) => row.approval_status === 'pending'}
      emptyPending="No pending client contacts. Contacts are added automatically from Delphi booking data."
      emptyOther={(status) =>
        `No ${status === 'all' ? '' : `${status} `}client contacts found.`
      }
    />
  );
};

export default ClientsPage;
