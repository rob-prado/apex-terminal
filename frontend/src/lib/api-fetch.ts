import 'server-only';
import { redirect } from 'next/navigation';
import { getSession } from './session';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333';

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiFailure {
  ok: false;
  status: number;
  message: string;
  errors: ApiFieldError[];
}

export interface ApiSuccess<T> {
  ok: true;
  status: number;
  data: T;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

interface ApiFetchOptions extends Omit<RequestInit, 'headers'> {
  headers?: Record<string, string>;
  authenticated?: boolean;
  redirectOnUnauthorized?: boolean;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<ApiResponse<T>> {
  const {
    authenticated = true,
    redirectOnUnauthorized = true,
    headers: customHeaders = {},
    cache = 'no-store',
    ...restOptions
  } = options;

  const headers: Record<string, string> = {
    ...customHeaders,
  };

  if (restOptions.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (authenticated) {
    const session = await getSession();
    if (!session) {
      if (redirectOnUnauthorized) {
        redirect('/logout?reason=expired');
      }
      return {
        ok: false,
        status: 401,
        message: 'Sessão expirada. Faça login novamente.',
        errors: [],
      };
    }
    headers['Authorization'] = `Bearer ${session.token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...restOptions,
      headers,
      cache,
    });
  } catch {
    return {
      ok: false,
      status: 503,
      message:
        'Não foi possível conectar à API do terminal. Verifique se o backend está em execução.',
      errors: [],
    };
  }

  if (response.status === 401 && redirectOnUnauthorized) {
    redirect('/logout?reason=expired');
  }

  const rawBody = await response.text();
  let parsedBody: unknown = null;

  if (rawBody) {
    try {
      parsedBody = JSON.parse(rawBody);
    } catch {
      parsedBody = null;
    }
  }

  if (!response.ok) {
    const bodyObj =
      parsedBody && typeof parsedBody === 'object'
        ? (parsedBody as {
            message?: string | string[];
            errors?: ApiFieldError[];
          })
        : null;

    const message = Array.isArray(bodyObj?.message)
      ? bodyObj.message.join(', ')
      : bodyObj?.message ?? `Erro inesperado (${response.status}).`;

    return {
      ok: false,
      status: response.status,
      message,
      errors: Array.isArray(bodyObj?.errors) ? bodyObj.errors : [],
    };
  }

  return {
    ok: true,
    status: response.status,
    data: parsedBody as T,
  };
}
