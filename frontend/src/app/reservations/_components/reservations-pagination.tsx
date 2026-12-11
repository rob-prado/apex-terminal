import Link from 'next/link';
import { PaginationMeta } from '@/lib/reservations';

interface ReservationsPaginationProps {
  meta: PaginationMeta;
  previousHref: string;
  nextHref: string;
}

export function ReservationsPagination({
  meta,
  previousHref,
  nextHref,
}: ReservationsPaginationProps) {
  return (
    <nav
      aria-label="Paginação de reservas"
      className="mt-5 flex items-center justify-between text-xs text-mist"
    >
      <span>
        Página <strong className="text-alabaster">{meta.page}</strong> de{' '}
        <strong className="text-alabaster">{meta.totalPages}</strong>
      </span>

      <div className="flex items-center gap-2">
        {meta.page > 1 ? (
          <Link
            href={previousHref}
            className="rounded-lg border border-titanium bg-hangar px-3 py-1.5 text-alabaster transition-colors hover:border-gold hover:text-gold"
          >
            Anterior
          </Link>
        ) : (
          <span className="cursor-not-allowed rounded-lg border border-titanium/50 px-3 py-1.5 text-mist/40">
            Anterior
          </span>
        )}

        {meta.page < meta.totalPages ? (
          <Link
            href={nextHref}
            className="rounded-lg border border-titanium bg-hangar px-3 py-1.5 text-alabaster transition-colors hover:border-gold hover:text-gold"
          >
            Próxima
          </Link>
        ) : (
          <span className="cursor-not-allowed rounded-lg border border-titanium/50 px-3 py-1.5 text-mist/40">
            Próxima
          </span>
        )}
      </div>
    </nav>
  );
}
