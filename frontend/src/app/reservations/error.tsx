'use client';

import Link from 'next/link';

interface ReservationsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ReservationsError({ reset }: ReservationsErrorProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian px-4">
      <div
        role="alert"
        className="w-full max-w-md rounded-xl border border-red-500/40 bg-hangar p-8 text-center"
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-red-400">
          Erro inesperado
        </p>
        <h1 className="mt-2 text-xl font-semibold text-alabaster">
          Não foi possível carregar as reservas
        </h1>
        <p className="mt-2 text-sm text-mist">
          Verifique se o servidor da API está em execução e tente novamente.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-obsidian transition-colors hover:bg-sand"
          >
            Tentar novamente
          </button>
          <Link
            href="/reservations"
            className="rounded-lg border border-titanium px-4 py-2 text-sm font-medium text-mist transition-colors hover:border-mist hover:text-alabaster"
          >
            Recarregar lista
          </Link>
        </div>
      </div>
    </div>
  );
}
