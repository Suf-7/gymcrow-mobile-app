const NOT_CONFIGURED = 'Set EXPO_PUBLIC_API_URL to connect GymFlow to the gym service.';

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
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
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const base = apiBaseUrl();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (options.idempotencyKey) headers['Idempotency-Key'] = options.idempotencyKey;

  let response: Response;
  try {
    response = await fetch(`${base}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError('Network error. Check your connection and try again.', 0, 'network');
  }

  if (response.status === 401) {
    onUnauthorized?.();
    throw new ApiError('Your session expired. Sign in again.', 401, 'unauthorized');
  }

  if (!response.ok) {
    const payload = await readError(response);
    throw new ApiError(payload.message, response.status, payload.code);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

async function readError(response: Response): Promise<{ message: string; code: string }> {
  try {
    const body = (await response.json()) as { message?: string; code?: string };
    return {
      message: body.message || 'The request failed.',
      code: body.code || 'request_failed',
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
