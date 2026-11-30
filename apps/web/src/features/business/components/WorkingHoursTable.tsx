import { WEEKDAY_LABELS, todayInZone, trimSeconds } from '@agendei/shared';
import { weekdayOf } from '../../../shared/lib/date';
import type { PublicWorkingHour } from '../data/business.repository';

// Semana começando na segunda, como no admin
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function WorkingHoursTable({
  hours,
  timeZone,
}: {
  hours: PublicWorkingHour[];
  timeZone: string;
}) {
  const today = weekdayOf(todayInZone(timeZone));

  return (
    <dl className="surface divide-y divide-slate-100 overflow-hidden dark:divide-white/5">
      {WEEK_ORDER.map((weekday) => {
        const ranges = hours.filter((h) => h.weekday === weekday);
        const isToday = weekday === today;
        return (
          <div
            key={weekday}
            className={`flex justify-between gap-4 px-4 py-2.5 text-sm ${
              isToday ? 'bg-brand-50 font-semibold dark:bg-brand-500/10' : ''
            }`}
          >
            <dt className="flex items-center gap-2 font-medium">
              {WEEKDAY_LABELS[weekday]}
              {isToday && (
                <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                  Hoje
                </span>
              )}
            </dt>
            <dd className={`text-right tabular-nums ${ranges.length ? '' : 'text-slate-400'}`}>
              {ranges.length
                ? ranges
                    .map((r) => `${trimSeconds(r.start_time)}–${trimSeconds(r.end_time)}`)
                    .join(', ')
                : 'Fechado'}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
