import Link from 'next/link';
import { UserRole } from '@/lib/auth-token';
import { canManageReservations } from '@/lib/reservations';

interface AppHeaderProps {
  role: UserRole;
  showNewButton?: boolean;
}

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Admin',
  AGENT: 'Agente',
  VIEWER: 'Leitura',
};

export function AppHeader({ role, showNewButton = true }: AppHeaderProps) {
  const canWrite = canManageReservations(role);

  return (
    <header className="border-b border-titanium bg-hangar/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/reservations"
            className="inline-flex items-center gap-2.5 rounded-md py-1 text-sm font-semibold uppercase tracking-[0.2em] text-gold transition-colors hover:text-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5 shrink-0 text-gold"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
            >
              <path d="M12 3 21 19H3L12 3Z" />
              <path d="M8.5 14h7" />
            </svg>
            <span>Apex Terminal</span>
          </Link>
          <span className="hidden text-xs text-mist sm:inline">
            Módulo de Reservas
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span
            title={`Perfil ${role}`}
            className="rounded-md border border-titanium bg-obsidian px-2.5 py-1.5 text-xs font-medium text-mist"
          >
            {ROLE_LABELS[role]}
          </span>

          {canWrite && showNewButton && (
            <Link
              href="/reservations/new"
              className="inline-flex min-h-10 items-center rounded-lg bg-gold px-3.5 py-2 text-xs font-semibold text-obsidian transition-colors hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
            >
              Nova Reserva
            </Link>
          )}

          <form action="/logout" method="post">
            <button
              type="submit"
              className="inline-flex min-h-10 items-center rounded-lg border border-titanium px-3 py-2 text-xs font-medium text-mist transition-colors hover:border-mist hover:text-alabaster focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
            >
              Sair
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
