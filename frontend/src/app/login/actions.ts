'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { apiFetch } from '@/lib/api-fetch';
import { setSessionCookie } from '@/lib/session';

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Informe o e-mail.')
    .email('Informe um e-mail válido.'),
  password: z.string().min(1, 'Informe a senha.'),
});

export interface LoginActionState {
  email?: string;
  error?: string;
  fieldErrors?: {
    email?: string;
    password?: string;
  };
}

interface LoginApiResponse {
  accessToken?: string;
  access_token?: string;
}

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const rawInput = {
    email: String(formData.get('email') ?? ''),
    password: String(formData.get('password') ?? ''),
  };

  const parsed = loginSchema.safeParse(rawInput);

  if (!parsed.success) {
    const fieldErrors: NonNullable<LoginActionState['fieldErrors']> = {};

    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if ((field === 'email' || field === 'password') && !fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }

    return { email: rawInput.email, fieldErrors };
  }

  const response = await apiFetch<LoginApiResponse>('/auth/login', {
    method: 'POST',
    authenticated: false,
    redirectOnUnauthorized: false,
    body: JSON.stringify(parsed.data),
  });

  if (!response.ok) {
    const fieldErrors: NonNullable<LoginActionState['fieldErrors']> = {};

    for (const err of response.errors) {
      if (err.field === 'email' || err.field === 'password') {
        fieldErrors[err.field] = err.message;
      }
    }

    return {
      email: rawInput.email,
      error: response.message,
      fieldErrors: Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
    };
  }

  const token = response.data.accessToken ?? response.data.access_token;

  if (!token) {
    return {
      email: rawInput.email,
      error: 'Resposta de autenticação inválida recebida do servidor.',
    };
  }

  await setSessionCookie(token);
  redirect('/reservations');
}
