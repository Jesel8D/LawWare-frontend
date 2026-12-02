export class BackendError extends Error {
  constructor(public readonly status: number, public readonly code: string) {
    super(code);
  }
}

const unavailable: (...args: unknown[]) => Promise<never> = async () => {
  throw new BackendError(503, 'BACKEND_DISCONNECTED');
};

// The local route handlers keep their API while the UI is developed offline.
export const getHealth = unavailable;
export const getIdentity = unavailable;
export const getOwnProfile = unavailable;
export const getCapabilities: (token: string) => Promise<{ capabilities: string[] }> = unavailable;
export const getModules: (token: string) => Promise<{ items: unknown[] }> = unavailable;
export const getProgress: (token: string) => Promise<{ items: unknown[] }> = unavailable;
export const getLessons = unavailable;
export const getLesson = unavailable;
export const setProgress = unavailable;
export const getNotice = unavailable;
export const getPublicNotice = unavailable;
export const getLabNotice = unavailable;
export const getLabAccount = unavailable;
export const labRegistration = unavailable;
export const adminRequest = unavailable;
export const dilemmaRequest = unavailable;
