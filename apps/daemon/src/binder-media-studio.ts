// BINDER Media Studio build policy. Modified from upstream OpenCreator.
// The official OpenCreator account service is disabled in this build.
// Model access is bring your own key or a BINDER endpoint only.
export const BINDER_OFFICIAL_SERVICE_ENABLED = false as const;

export function isBinderBlockedOfficialUrl(target: string | URL): boolean {
  try {
    const host = new URL(target.toString()).hostname.toLowerCase();
    return host === 'open-creator.ai' || host.endsWith('.open-creator.ai');
  } catch {
    return false;
  }
}

export function assertBinderOfficialUrlAllowed(target: string | URL): void {
  if (isBinderBlockedOfficialUrl(target)) {
    throw new Error('Official OpenCreator service is disabled in BINDER Media Studio');
  }
}
