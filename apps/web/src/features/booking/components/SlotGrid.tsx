import { formatInZone } from '@agendei/shared';
import { useQuery } from '@tanstack/react-query';
import { Icon, type IconName } from '../../../shared/ui/Icon';
import { ErrorState } from '../../../shared/ui/States';
import { slotsQuery } from '../data/booking.queries';

interface SlotGridProps {
  businessId: string;
  serviceId: string;
  date: string;
  timeZone: string;
  value: string | null;
  onChange: (slotStart: string) => void;
}

const PERIODS: { label: string; icon: IconName; until: number }[] = [
  { label: 'Manhã', icon: 'sun', until: 12 },
  { label: 'Tarde', icon: 'sunset', until: 18 },
  { label: 'Noite', icon: 'moon', until: 24 },
];

const gridClass = 'grid grid-cols-4 gap-2 sm:grid-cols-6';

export function SlotGrid({
  businessId,
  serviceId,
  date,
  timeZone,
  value,
  onChange,
}: SlotGridProps) {
  const {
    data: slots,
    isPending,
    isError,
    refetch,
  } = useQuery(slotsQuery(businessId, serviceId, date));

  if (isPending) {
    return (
      <div className={gridClass} aria-label="Carregando">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="skeleton h-11" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState message="Não foi possível carregar os horários." onRetry={() => refetch()} />
    );
  }

  if (!slots.length) {
    return (
      <p className="surface flex items-center gap-3 p-4 text-slate-500">
        <Icon name="calendar" className="size-5 shrink-0" />
        Sem horários livres neste dia. Que tal tentar outra data?
      </p>
    );
  }

  // Agrupa por período do dia para facilitar a leitura no celular
  const groups = PERIODS.map((period, i) => ({
    ...period,
    items: slots.filter(({ slot_start }) => {
      const hour = Number(formatInZone(slot_start, timeZone, 'HH'));
      return hour < period.until && hour >= (PERIODS[i - 1]?.until ?? 0);
    }),
  })).filter((g) => g.items.length);

  return (
    <div className="space-y-5" role="radiogroup" aria-label="Horário">
      {groups.map((group) => (
        <div key={group.label} className="animate-fade-up">
          <p className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wide text-slate-500 uppercase">
            <Icon name={group.icon} className="size-4" />
            {group.label}
            <span className="font-medium normal-case">· {group.items.length} livres</span>
          </p>
          <div className={gridClass}>
            {group.items.map(({ slot_start }) => {
              const selected = slot_start === value;
              return (
                <button
                  key={slot_start}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChange(slot_start)}
                  className={`rounded-xl border py-2.5 text-sm font-bold tabular-nums transition duration-150 active:scale-95 ${
                    selected
                      ? 'bg-gradient-brand animate-pop border-transparent text-white shadow-lg shadow-brand-600/30'
                      : 'border-slate-200 bg-white hover:border-brand-400 hover:text-brand-700 dark:border-white/10 dark:bg-white/5 dark:hover:text-brand-200'
                  }`}
                >
                  {formatInZone(slot_start, timeZone, 'HH:mm')}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
