export type DelphiSyncLastRun = {
  operationId: string;
  finishedAt: string;
  summary: string;
  propertyId?: number;
};

const PREFIX = 'confserv_delphi_sync_last_';

export function lastRunStorageKey(operationId: string, propertyId?: number): string {
  return propertyId != null ? `${PREFIX}${operationId}_${propertyId}` : `${PREFIX}${operationId}`;
}

export function readDelphiSyncLastRun(operationId: string, propertyId?: number): DelphiSyncLastRun | null {
  try {
    const raw = sessionStorage.getItem(lastRunStorageKey(operationId, propertyId));
    if (!raw) return null;
    return JSON.parse(raw) as DelphiSyncLastRun;
  } catch {
    return null;
  }
}

export function writeDelphiSyncLastRun(run: DelphiSyncLastRun): void {
  try {
    sessionStorage.setItem(
      lastRunStorageKey(run.operationId, run.propertyId),
      JSON.stringify(run),
    );
  } catch {
    /* quota / private mode */
  }
}
