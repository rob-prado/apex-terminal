'use client';

import { useActionState } from 'react';
import { loginAction, LoginActionState } from './actions';

const initialState: LoginActionState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState,
  );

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
          placeholder="robert@apex.aero"
          disabled={isPending}
          className="w-full rounded-lg border border-titanium bg-obsidian px-3.5 py-2.5 text-sm text-alabaster placeholder:text-mist/50 focus:border-gold focus:outline-none disabled:opacity-60"
        />
        {state.fieldErrors?.email && (
          <p className="mt-1.5 text-xs text-red-400">
            {state.fieldErrors.email}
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
          placeholder="••••••••"
          disabled={isPending}
          className="w-full rounded-lg border border-titanium bg-obsidian px-3.5 py-2.5 text-sm text-alabaster placeholder:text-mist/50 focus:border-gold focus:outline-none disabled:opacity-60"
        />
        {state.fieldErrors?.password && (
          <p className="mt-1.5 text-xs text-red-400">
            {state.fieldErrors.password}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-obsidian transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? 'Autenticando...' : 'Entrar no Terminal'}
      </button>

      <div className="border-t border-titanium pt-4 text-xs text-mist">
        <p className="mb-1.5 font-medium text-alabaster">
          Contas de demonstração (senha:{' '}
          <code className="text-gold">apex1234</code>)
        </p>
        <ul className="space-y-1">
          <li>
            <span className="font-mono text-alabaster">robert@apex.aero</span> —
            ADMIN
          </li>
          <li>
            <span className="font-mono text-alabaster">raquell@apex.aero</span>{' '}
            — AGENT
          </li>
          <li>
            <span className="font-mono text-alabaster">luiz@apex.aero</span> —
            VIEWER
          </li>
        </ul>
      </div>
    </form>
  );
}
