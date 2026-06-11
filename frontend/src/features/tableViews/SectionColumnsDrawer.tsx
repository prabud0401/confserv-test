import React from 'react';
import RightDrawer from '@/components/shell/RightDrawer';
import TableViewColumnEditor from '@/features/tableViews/TableViewColumnEditor';

type Props = {
  open: boolean;
  onClose: () => void;
  viewKey: string;
  title: string;
  subtitle?: string;
  onSaved?: (columnOrder: string[]) => void;
};

/** Right panel column/field editor — same component as Settings → Main tables. */
const SectionColumnsDrawer: React.FC<Props> = ({
  open,
  onClose,
  viewKey,
  title,
  subtitle = 'Show, hide, and reorder fields',
  onSaved,
}) => (
  <RightDrawer open={open} onClose={onClose} title={title} subtitle={subtitle} width={480}>
    <TableViewColumnEditor
      viewKey={viewKey}
      onSaved={(order) => {
        onSaved?.(order);
        onClose();
      }}
    />
  </RightDrawer>
);

export default SectionColumnsDrawer;
