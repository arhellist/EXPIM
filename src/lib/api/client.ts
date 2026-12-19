/* eslint-disable local-rules/no-direct-fetch, local-rules/no-json-parse-without-zod -- канонический HTTP-клиент UI */
export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: string, message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

/** Префикс для демо на https://arhellist.ru/EXPIM (NEXT_PUBLIC_BASE_PATH). */
export function apiPath(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(apiPath(path), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const text = await res.text();
  const body = text ? (JSON.parse(text) as T | ApiErrorBody) : null;
  if (!res.ok) {
    const err = body && typeof body === 'object' && 'error' in body ? (body as ApiErrorBody).error : null;
    throw new ApiError(
      err?.code ?? 'UNKNOWN',
      err?.message ?? res.statusText,
      res.status,
      err?.details,
    );
  }
  return body as T;
}