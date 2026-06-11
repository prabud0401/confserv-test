import React from 'react';
import { Breadcrumb } from '@/components/internal/ui';
import type { StaffBreadcrumbItem } from '@/lib/staffBreadcrumb';

type Props = {
  segments: StaffBreadcrumbItem[];
};

/** @deprecated Use Breadcrumb from @/components/internal/ui */
const HeaderBreadcrumb: React.FC<Props> = ({ segments }) => <Breadcrumb items={segments} />;

export default HeaderBreadcrumb;
