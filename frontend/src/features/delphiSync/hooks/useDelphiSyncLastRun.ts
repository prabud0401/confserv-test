import { useCallback, useState } from 'react';
import { readDelphiSyncLastRun, writeDelphiSyncLastRun, type DelphiSyncLastRun } from '../sessionStorage';

export function useDelphiSyncLastRun(operationId: string, propertyId?: number) {
  const [lastRun, setLastRun] = useState<DelphiSyncLastRun | null>(() =>
    readDelphiSyncLastRun(operationId, propertyId),
  );

  const recordRun = useCallback(
    (summary: string) => {
      const run: DelphiSyncLastRun = {
        operationId,
        propertyId,
        finishedAt: new Date().toISOString(),
        summary,
      };
      writeDelphiSyncLastRun(run);
      setLastRun(run);
    },
    [operationId, propertyId],
  );

  return { lastRun, recordRun };
}
