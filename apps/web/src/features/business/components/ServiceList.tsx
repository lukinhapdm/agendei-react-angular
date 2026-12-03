import { Link } from 'react-router';
import { formatDuration, formatPrice } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';
import type { PublicService } from '../data/business.repository';

// Cards de serviços; cada um leva ao agendamento já com o serviço escolhido
export function ServiceList({ services }: { services: PublicService[] }) {
  if (!services.length) {
    return <p className="text-slate-500">Nenhum serviço disponível no momento.</p>;
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
      {services.map((service) => (
        <li key={service.id}>
          <Link
            to={`agendar?servico=${service.id}`}
            className="surface group flex items-center justify-between gap-4 p-4 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-600/10 active:scale-[0.98] dark:hover:border-brand-400/50"
          >
            <div className="min-w-0">
              <h3 className="font-bold">{service.name}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                <Icon name="clock" className="size-4" />
                {formatDuration(service.duration_min)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className="text-lg font-extrabold text-brand-700 dark:text-brand-200">
                {formatPrice(service.price_cents)}
              </span>
              <span className="bg-gradient-brand grid size-10 place-items-center rounded-xl text-white shadow-md shadow-brand-600/30 transition group-hover:translate-x-0.5">
                <Icon name="arrowRight" className="size-4" />
                <span className="sr-only">Agendar</span>
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
