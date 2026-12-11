import Link from 'next/link';
import { UserRole } from '@/lib/auth-token';
import { canManageReservations } from '@/lib/reservations';

interface AppHeaderProps {
  role: UserRole;
  showNewButton?: boolean;
}

export function AppHeader({ role, showNewButton = true }: AppHeaderProps) {
  const canWrite = canManageReservations(role);

  return (
    <header className="border-b border-titanium bg-hangar/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/reservations"
            className="text-sm font-semibold uppercase tracking-[0.2em] text-gold hover:text-sand"
          >
            Apex Terminal
          </Link>
          <span className="hidden text-xs text-mist sm:inline">
            Módulo de Reservas
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-md border border-titanium bg-obsidian px-2.5 py-1 font-mono text-xs text-mist">
            {role}
          </span>

          {canWrite && showNewButton && (
            <Link
              href="/reservations/new"
              className="rounded-lg bg-gold px-3.5 py-1.5 text-xs font-semibold text-obsidian transition-colors hover:bg-sand"
            >
              Nova Reserva
            </Link>
          )}

          <form action="/logout" method="post">
            <button
              type="submit"
              className="rounded-lg border border-titanium px-3 py-1.5 text-xs font-medium text-mist transition-colors hover:border-mist hover:text-alabaster"
            >
              Sair
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
