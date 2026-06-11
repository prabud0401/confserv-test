import React from 'react';
import ChangelogHistoryButton from './ChangelogHistoryButton';
import { EVENT_ITEM_FIELD_LABELS } from '@/lib/eventLineItemCatalog';
import type { EventItemChangelogEntry } from '@/types/bookingMirror';

type Props = {
  fieldKey: string;
  entries: EventItemChangelogEntry[];
  isLoading?: boolean;
  onRestore?: (value: string | null) => void;
  onOpenInPanel?: () => void;
};

const FieldChangelogButton: React.FC<Props> = ({
  fieldKey,
  entries,
  isLoading,
  onRestore,
  onOpenInPanel,
}) => {
  const label = EVENT_ITEM_FIELD_LABELS[fieldKey] ?? fieldKey;

  return (
    <ChangelogHistoryButton
      title={label}
      entries={entries}
      isLoading={isLoading}
      fieldKey={fieldKey}
      ariaLabel={`History for ${label}`}
      onRestore={
        onRestore
          ? (entry) => onRestore(entry.old_value)
          : undefined
      }
      onOpenInPanel={onOpenInPanel}
    />
  );
};

export default FieldChangelogButton;
