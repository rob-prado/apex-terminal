'use client';

import { useActionState } from 'react';
import { loginAction, LoginActionState } from './actions';

const initialState: LoginActionState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState,
  );

  const emailError = state.fieldErrors?.email;
  const passwordError = state.fieldErrors?.password;

  return (
    <form action={formAction} noValidate className="space-y-5">
      {state.error && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
        >
          {state.error}
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-mist"
        >
          E-mail corporativo
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.email ?? ''}
          disabled={isPending}
          aria-invalid={Boolean(emailError)}
          aria-describedby={emailError ? 'email-error' : undefined}
          placeholder="nome@apex.aero"
          className={`min-h-11 w-full rounded-lg border bg-obsidian px-3.5 py-2.5 text-sm text-alabaster placeholder:text-mist/50 focus-visible:outline-none focus-visible:ring-2 disabled:opacity-60 ${
            emailError
              ? 'border-red-500 focus-visible:border-red-400 focus-visible:ring-red-500/40'
              : 'border-titanium focus-visible:border-gold focus-visible:ring-gold/40'
          }`}
        />
        {emailError && (
          <p id="email-error" role="alert" className="mt-1.5 text-xs text-red-400">
            {emailError}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-mist"
        >
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          disabled={isPending}
          aria-invalid={Boolean(passwordError)}
          aria-describedby={passwordError ? 'password-error' : undefined}
          placeholder="••••••••"
          className={`min-h-11 w-full rounded-lg border bg-obsidian px-3.5 py-2.5 text-sm text-alabaster placeholder:text-mist/50 focus-visible:outline-none focus-visible:ring-2 disabled:opacity-60 ${
            passwordError
              ? 'border-red-500 focus-visible:border-red-400 focus-visible:ring-red-500/40'
              : 'border-titanium focus-visible:border-gold focus-visible:ring-gold/40'
          }`}
        />
        {passwordError && (
          <p id="password-error" role="alert" className="mt-1.5 text-xs text-red-400">
            {passwordError}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="min-h-11 w-full rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-obsidian transition-colors hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? 'Autenticando...' : 'Entrar no terminal'}
      </button>
    </form>
  );
}
