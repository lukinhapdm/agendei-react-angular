import { formatDate } from '@agendei/shared';
import { useEffect, useRef } from 'react';
import { weekdayOf } from '../../../shared/lib/date';

interface DatePickerProps {
  days: string[];
  value: string;
  openWeekdays: Set<number>;
  onChange: (date: string) => void;
}

export function DatePicker({ days, value, openWeekdays, onChange }: DatePickerProps) {
  const selectedRef = useRef<HTMLButtonElement>(null);

  // Mantém o dia escolhido visível quando a página abre com uma data mais adiante
  useEffect(() => {
    selectedRef.current?.scrollIntoView?.({
      block: 'nearest',
      inline: 'center',
      behavior: 'smooth',
    });
  }, [value]);

  return (
    <div
      className="-mx-4 flex snap-x gap-2 overflow-x-auto scroll-px-4 px-4 pt-1 pb-3 [scrollbar-width:none]"
      role="radiogroup"
      aria-label="Data"
    >
      {days.map((date, i) => {
        const closed = !openWeekdays.has(weekdayOf(date));
        const selected = date === value;
        return (
          <button
            key={date}
            ref={selected ? selectedRef : undefined}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={closed}
            onClick={() => onChange(date)}
            className={`flex w-16 shrink-0 snap-start flex-col items-center rounded-2xl border py-2.5 text-sm transition duration-200 active:scale-95 ${
              selected
                ? 'bg-gradient-brand -translate-y-0.5 border-transparent text-white shadow-lg shadow-brand-600/30'
                : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-brand-300 dark:border-white/10 dark:bg-white/5'
            } disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:translate-y-0 disabled:hover:border-slate-200`}
          >
            <span
              className={`text-[11px] font-semibold uppercase ${selected ? 'text-white/80' : 'text-slate-500'}`}
            >
              {i === 0 ? 'Hoje' : formatDate(date, 'EEEE').slice(0, 3)}
            </span>
            <span className="text-xl font-extrabold">{formatDate(date, 'dd')}</span>
            <span className={`text-[11px] ${selected ? 'text-white/80' : 'text-slate-500'}`}>
              {formatDate(date, 'MMM')}
            </span>
          </button>
        );
      })}
    </div>
  );
}
