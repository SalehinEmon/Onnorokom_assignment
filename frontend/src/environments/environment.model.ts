export interface AppEnvironment {
  production: boolean;
  apiBaseUrl: string;
}

export function readRuntimeApiUrl(fallback: string): string {
  const runtimeUrl = (globalThis as { __env?: { API_URL?: string } }).__env?.API_URL;
  return runtimeUrl && runtimeUrl.trim().length > 0 ? runtimeUrl.trim().replace(/\/+$/, '') : fallback;
}
