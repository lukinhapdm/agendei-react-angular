import { APPOINTMENT_STATUS_LABEL, formatInZone } from '@agendei/shared';
import { useState } from 'react';
import { Link } from 'react-router';
import { formatPrice } from '../../../shared/lib/format';
import type { MyAppointment } from '../data/appointments.repository';

const STATUS_CLASS: Record<MyAppointment['status'], string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  confirmed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
  cancelled: 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400',
  completed: 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200',
};

interface AppointmentCardProps {
  appointment: MyAppointment;
  canCancel: boolean;
  onCancel: (id: string) => void;
}

export function AppointmentCard({ appointment, canCancel, onCancel }: AppointmentCardProps) {
  const [confirming, setConfirming] = useState(false);
  const { business, service } = appointment;
  const zone = business.timezone;
  const muted = appointment.status === 'cancelled';

  return (
    <li
      className={`surface flex animate-fade-up gap-4 p-4 transition ${muted ? 'opacity-60' : 'hover:shadow-md'}`}
    >
      {/* Bloco de data estilo calendário */}
      <div
        aria-hidden="true"
        className={`flex w-16 shrink-0 flex-col items-center justify-center rounded-2xl py-2 ${
          muted
            ? 'bg-slate-100 text-slate-500 dark:bg-white/5'
            : 'bg-gradient-brand text-white shadow-md shadow-brand-600/25'
        }`}
      >
        <span className="text-[11px] font-bold uppercase opacity-80">
          {formatInZone(appointment.starts_at, zone, 'MMM')}
        </span>
        <span className="text-2xl leading-none font-extrabold">
          {formatInZone(appointment.starts_at, zone, 'dd')}
        </span>
        <span className="mt-0.5 text-xs font-semibold opacity-90">
          {formatInZone(appointment.starts_at, zone, 'HH:mm')}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="font-bold first-letter:uppercase">
            {formatInZone(appointment.starts_at, zone, "EEE, dd/MM/yyyy 'às' HH:mm")}
          </p>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_CLASS[appointment.status]}`}
          >
            {APPOINTMENT_STATUS_LABEL[appointment.status]}
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {/* Serviço pausado some do embed pelo RLS público */}
          {service
            ? `${service.name} · ${formatPrice(service.price_cents)}`
            : 'Serviço indisponível'}{' '}
          ·{' '}
          <Link to={`/b/${business.slug}`} className="link">
            {business.name}
          </Link>
        </p>
        {appointment.notes && (
          <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-500 italic dark:bg-white/5">
            “{appointment.notes}”
          </p>
        )}

        {canCancel && (
          <div className="mt-3 flex flex-wrap items-center justify-end gap-2 text-sm">
            {confirming ? (
              <div className="flex animate-pop flex-wrap items-center justify-end gap-2">
                <span className="font-medium">Cancelar este horário?</span>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="btn-ghost px-3 py-1.5 text-sm"
                >
                  Não
                </button>
                <button
                  type="button"
                  onClick={() => onCancel(appointment.id)}
                  className="btn bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700"
                >
                  Sim, cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="btn px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
              >
                Cancelar
              </button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}
