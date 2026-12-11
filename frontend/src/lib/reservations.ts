import { UserRole } from './auth-token';

export type ReservationStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'COMPLETED'
  | 'CANCELLED';

export type SlotType = 'VIP_LOUNGE' | 'HANGAR' | 'GATE';

export interface ReservationItem {
  id: string;
  passengerId: string;
  slotId: string;
  scheduledAt: string;
  status: ReservationStatus;
  createdAt: string;
  passenger: {
    id: string;
    name: string;
    email: string;
    vipTier: string | null;
  };
  slot: {
    id: string;
    name: string;
    type: SlotType | string;
    startsAt: string;
    endsAt: string;
  };
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ReservationsListResponse {
  reservations: ReservationItem[];
  meta: PaginationMeta;
}

export interface ReservationDetailResponse {
  reservation: ReservationItem;
}

export interface SlotOption {
  id: string;
  name: string;
  type: SlotType | string;
  startsAt: string;
  endsAt: string;
  isAvailable: boolean;
}

export interface PassengerOption {
  id: string;
  name: string;
  email: string;
  vipTier: string | null;
}

export const RESERVATION_STATUSES: ReservationStatus[] = [
  'PENDING',
  'CONFIRMED',
  'CHECKED_IN',
  'COMPLETED',
  'CANCELLED',
];

export const STATUS_LABELS: Record<ReservationStatus, string> = {
  PENDING: 'Pendente',
  CONFIRMED: 'Confirmada',
  CHECKED_IN: 'Check-in',
  COMPLETED: 'Concluída',
  CANCELLED: 'Cancelada',
};

const SLOT_TYPE_LABELS: Record<string, string> = {
  VIP_LOUNGE: 'Sala VIP',
  HANGAR: 'Hangar',
  GATE: 'Portão',
};

export function canManageReservations(role: UserRole): boolean {
  return role === 'ADMIN' || role === 'AGENT';
}

export function formatSlotType(type: string): string {
  return SLOT_TYPE_LABELS[type] ?? type;
}

export function formatDateTimeSP(isoString: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoString));
}

export function formatDateSP(isoString: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(isoString));
}

export function formatTimeRangeSP(startsAt: string, endsAt: string): string {
  const formatter = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
  });

  return `${formatter.format(new Date(startsAt))} – ${formatter.format(new Date(endsAt))}`;
}
