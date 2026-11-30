import { formatInZone, todayInZone } from '@agendei/shared';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router';
import { nextDays, weekdayOf } from '../../shared/lib/date';
import { formatDuration, formatPrice } from '../../shared/lib/format';
import { businessBySlugQuery } from '../business/data/business.queries';
import { Icon } from '../../shared/ui/Icon';
import { EmptyState, ErrorState } from '../../shared/ui/States';
import { DatePicker } from './components/DatePicker';
import { SlotGrid } from './components/SlotGrid';
import { Stepper } from './components/Stepper';

const DAYS_AHEAD = 14;

export function BookingPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [params, setParams] = useSearchParams();
  const { data: business, isPending, isError } = useQuery(businessBySlugQuery(slug));

  if (isPending) {
    return (
      <div className="space-y-6" aria-label="Carregando">
        <div className="skeleton h-28" />
        <div className="skeleton h-20" />
        <div className="skeleton h-40" />
      </div>
    );
  }
  if (isError) return <ErrorState message="Não foi possível carregar o negócio." />;

  const service = business?.services.find((s) => s.id === params.get('servico'));
  if (!business || !service) {
    return (
      <EmptyState icon="sparkles" title="Serviço não encontrado">
        <Link to={`/b/${slug}`} className="btn-primary mt-6">
          Ver serviços disponíveis
        </Link>
      </EmptyState>
    );
  }

  const openWeekdays = new Set(business.working_hours.map((h) => h.weekday));
  const days = nextDays(todayInZone(business.timezone), DAYS_AHEAD);
  const openDays = days.filter((d) => openWeekdays.has(weekdayOf(d)));
  // Data inválida, passada ou fechada na URL cai no primeiro dia aberto
  const requested = params.get('data');
  const date = requested && openDays.includes(requested) ? requested : openDays[0];
  const slot = params.get('horario');

  // replace evita uma entrada no histórico a cada clique de data ou horário
  const update = (changes: Record<string, string | null>) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(changes)) {
          if (value === null) next.delete(key);
          else next.set(key, value);
        }
        return next;
      },
      { replace: true },
    );

  return (
    <article className="mx-auto max-w-3xl space-y-8 pb-28">
      <title>{`Agendar ${service.name} · ${business.name}`}</title>
      <Stepper current={1} />

      <header className="surface flex animate-fade-up items-center gap-4 p-4 sm:p-5">
        {business.logo_url ? (
          <img
            src={business.logo_url}
            alt=""
            className="size-14 shrink-0 rounded-2xl object-cover"
          />
        ) : (
          <span className="bg-gradient-brand grid size-14 shrink-0 place-items-center rounded-2xl text-white">
            <Icon name="sparkles" className="size-6" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-extrabold sm:text-2xl">{service.name}</h1>
          <p className="flex flex-wrap items-center gap-x-3 text-sm text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <Icon name="clock" className="size-4" /> {formatDuration(service.duration_min)}
            </span>
            <span className="font-bold text-brand-700 dark:text-brand-200">
              {formatPrice(service.price_cents)}
            </span>
          </p>
        </div>
        <Link to={`/b/${slug}`} className="btn-ghost shrink-0 px-3 py-2 text-sm">
          <Icon name="arrowLeft" className="size-4" />
          <span className="sr-only sm:not-sr-only">Trocar</span>
          <span className="sr-only">serviço em {business.name}</span>
        </Link>
      </header>

      <section aria-labelledby="date-title" className="animate-fade-up [animation-delay:80ms]">
        <h2 id="date-title" className="mb-3 text-lg font-bold">
          Escolha o dia
        </h2>
        <DatePicker
          days={days}
          value={date}
          openWeekdays={openWeekdays}
          onChange={(d) => update({ data: d, horario: null })}
        />
      </section>

      <section aria-labelledby="slot-title" className="animate-fade-up [animation-delay:160ms]">
        <h2 id="slot-title" className="mb-3 text-lg font-bold">
          Escolha o horário
        </h2>
        {date ? (
          <SlotGrid
            businessId={business.id}
            serviceId={service.id}
            date={date}
            timeZone={business.timezone}
            value={slot}
            onChange={(s) => update({ data: date, horario: s })}
          />
        ) : (
          <p className="text-slate-500">Sem dias de atendimento nas próximas duas semanas.</p>
        )}
      </section>

      {slot && (
        <div className="fixed inset-x-0 bottom-0 z-30 animate-slide-up px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 rounded-2xl border border-white/20 bg-slate-900/90 p-3 pl-5 text-white shadow-2xl shadow-brand-900/40 backdrop-blur-xl dark:bg-white/10">
            <p className="min-w-0 text-sm">
              <span className="block text-xs text-white/60">Seu horário</span>
              <span className="block truncate font-bold first-letter:uppercase">
                {formatInZone(slot, business.timezone, "EEEE, dd 'de' MMMM 'às' HH:mm")}
              </span>
            </p>
            <Link to={`/b/${slug}/confirmar?${params}`} className="btn-primary shrink-0 py-2.5">
              Continuar
            </Link>
          </div>
        </div>
      )}
    </article>
  );
}
