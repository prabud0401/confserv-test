export function userApprovalsListPath(basePath: string): string {
  return `${basePath}/user-approvals`;
}

export function userApprovalsDetailPath(basePath: string, externalUserId: number): string {
  return `${basePath}/user-approvals/${externalUserId}`;
}

export function clientsListPath(basePath: string): string {
  return `${basePath}/clients`;
}

export function clientsDetailPath(basePath: string, externalUserId: number): string {
  return `${basePath}/clients/${externalUserId}`;
}
