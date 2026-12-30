import type { GymChoice } from '@/src/types/api';

const NOT_CONFIGURED = 'Set EXPO_PUBLIC_API_URL to connect GymFlow to the gym service.';

export class ApiError extends Error {
  status: number;
  code: string;
  /** Set with code `gym_required`, when one sign-in fits several gyms. */
  gyms: GymChoice[];

  constructor(message: string, status: number, code: string, gyms: GymChoice[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.gyms = gyms;
  }
}

let accessToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

export function apiBaseUrl(): string {
  const url = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (!url) {
    throw new ApiError(NOT_CONFIGURED, 0, 'not_configured');
  }
  return url.replace(/\/$/, '');
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  idempotencyKey?: string;
  timeoutMs?: number;
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const base = apiBaseUrl();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (options.idempotencyKey) headers['Idempotency-Key'] = options.idempotencyKey;

  // A weak signal can leave a request hanging for minutes. Give up and say so.
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), options.timeoutMs ?? 30_000);
  let response: Response;
  try {
    response = await fetch(`${base}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: abort.signal,
    });
  } catch {
    throw new ApiError('Network error. Check your connection and try again.', 0, 'network');
  } finally {
    clearTimeout(timer);
  }

  // A 401 only means an expired session if we sent one. Signing in with a wrong
  // password is also a 401 and must show the server's own message.
  if (response.status === 401 && headers.Authorization) {
    onUnauthorized?.();
    throw new ApiError('Your session expired. Sign in again.', 401, 'unauthorized');
  }

  if (!response.ok) {
    const payload = await readError(response);
    throw new ApiError(payload.message, response.status, payload.code, payload.gyms);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

async function readError(response: Response): Promise<{ message: string; code: string; gyms?: GymChoice[] }> {
  try {
    const body = (await response.json()) as { message?: string; code?: string; gyms?: GymChoice[] };
    return {
      message: body.message || 'The request failed.',
      code: body.code || 'request_failed',
      gyms: body.gyms,
    };
  } catch {
    return { message: 'The request failed.', code: 'request_failed' };
  }
}

export function withQuery(path: string, query: Record<string, string | null | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value) params.set(key, value);
  }
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}
