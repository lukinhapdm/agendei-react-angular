import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { EmptyState, ErrorState } from '../../shared/ui/States';
import { BusinessHeader } from './components/BusinessHeader';
import { ServiceList } from './components/ServiceList';
import { WorkingHoursTable } from './components/WorkingHoursTable';
import { businessBySlugQuery } from './data/business.queries';

// Página pública do negócio (/b/:slug) com serviços e horários
export function BusinessPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { data: business, isPending, isError, refetch } = useQuery(businessBySlugQuery(slug));

  if (isPending) {
    return (
      <div className="space-y-6" aria-label="Carregando">
        <div className="skeleton h-56 rounded-3xl" />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="skeleton h-24" />
          <div className="skeleton h-24" />
        </div>
      </div>
    );
  }

  if (isError) {
    return <ErrorState message="Não foi possível carregar o negócio." onRetry={() => refetch()} />;
  }

  // Consulta ok mas sem resultado: slug inexistente
  if (!business) {
    return (
      <EmptyState icon="store" title="Negócio não encontrado">
        <title>Negócio não encontrado · Agendei</title>
        <p className="mt-2 text-slate-600 dark:text-slate-300">Confira se o link está correto.</p>
      </EmptyState>
    );
  }

  return (
    <article className="space-y-10">
      {/* React 19 move <title> para o <head> automaticamente */}
      <title>{`${business.name} · Agendei`}</title>
      <BusinessHeader business={business} />

      <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
        <section
          aria-labelledby="services-title"
          className="animate-fade-up [animation-delay:100ms]"
        >
          <h2 id="services-title" className="mb-4 text-xl font-bold">
            Serviços
          </h2>
          <ServiceList services={business.services} />
        </section>

        <section aria-labelledby="hours-title" className="animate-fade-up [animation-delay:200ms]">
          <h2 id="hours-title" className="mb-4 text-xl font-bold">
            Horário de funcionamento
          </h2>
          <WorkingHoursTable hours={business.working_hours} timeZone={business.timezone} />
        </section>
      </div>
    </article>
  );
}
