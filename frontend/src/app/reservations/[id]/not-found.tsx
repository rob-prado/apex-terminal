import Link from 'next/link';

export default function ReservationNotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian px-4">
      <div className="w-full max-w-md rounded-xl border border-titanium bg-hangar p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold">
          404 — Não encontrado
        </p>
        <h1 className="mt-2 text-xl font-semibold text-alabaster">
          Reserva não encontrada
        </h1>
        <p className="mt-2 text-sm text-mist">
          O registro solicitado não existe ou foi removido do terminal.
        </p>
        <Link
          href="/reservations"
          className="mt-6 inline-block rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-obsidian transition-colors hover:bg-sand"
        >
          Voltar para reservas
        </Link>
      </div>
    </div>
  );
}
