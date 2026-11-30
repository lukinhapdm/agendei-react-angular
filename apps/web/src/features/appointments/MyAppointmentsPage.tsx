import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../../core/auth/auth-context';
import { businessKeys } from '../business/data/business.queries';
import { Alert, EmptyState, ErrorState } from '../../shared/ui/States';
import { AppointmentCard } from './components/AppointmentCard';
import { myAppointmentsQuery } from './data/appointments.queries';
import { cancelAppointment, type MyAppointment } from './data/appointments.repository';

const ACTIVE = new Set<MyAppointment['status']>(['pending', 'confirmed']);

export function MyAppointmentsPage() {
  const booked = (useLocation().state as { booked?: boolean } | null)?.booked;
  // O loader requireAuth garante a sessão antes desta página montar
  const userId = useAuth().session?.user.id ?? '';
  const queryClient = useQueryClient();
  const options = myAppointmentsQuery(userId);
  const query = useQuery({ ...options, enabled: !!userId });
  // A chave vinda de queryOptions carrega o tipo dos dados para get/setQueryData
  const key = options.queryKey;

  const cancel = useMutation({
    mutationFn: cancelAppointment,
    // Otimista: marca como cancelado na hora e guarda o estado anterior para desfazer
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key);
      queryClient.setQueryData(key, (list) =>
        list?.map((a) => (a.id === id ? { ...a, status: 'cancelled' as const } : a)),
      );
      return { previous };
    },
    onError: (_error, _id, context) => queryClient.setQueryData(key, context?.previous),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: key });
      // O horário volta a ficar livre na vitrine
      queryClient.invalidateQueries({ queryKey: businessKeys.all });
    },
  });

  const now = new Date().toISOString();
  const all = query.data ?? [];
  const upcoming = all.filter((a) => a.starts_at >= now && ACTIVE.has(a.status));
  const history = all.filter((a) => !upcoming.includes(a)).reverse();

  return (
    <section className="mx-auto max-w-3xl space-y-8">
      <title>Meus agendamentos · Agendei</title>
      {booked && (
        <Alert tone="success" role="status">
          <strong>Agendamento confirmado! 🎉</strong> Você receberá a confirmação do
          estabelecimento.
        </Alert>
      )}
      {cancel.isError && <Alert tone="error">Não foi possível cancelar. Tente novamente.</Alert>}

      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Meus agendamentos</h1>
        {!!upcoming.length && (
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            Você tem{' '}
            <strong className="text-brand-700 dark:text-brand-200">{upcoming.length}</strong>{' '}
            {upcoming.length === 1 ? 'horário marcado' : 'horários marcados'}.
          </p>
        )}
      </header>

      {query.isPending ? (
        <div className="space-y-3" aria-label="Carregando">
          <div className="skeleton h-28" />
          <div className="skeleton h-28" />
        </div>
      ) : query.isError ? (
        <ErrorState
          message="Não foi possível carregar seus agendamentos."
          onRetry={() => query.refetch()}
        />
      ) : !all.length ? (
        <EmptyState icon="calendar" title="Você ainda não tem agendamentos">
          <p className="mt-1 text-slate-600 dark:text-slate-300">Bora marcar o primeiro?</p>
          <Link to="/" className="btn-primary mt-6">
            Encontrar um horário
          </Link>
        </EmptyState>
      ) : (
        <>
          <AppointmentList
            title="Próximos"
            empty="Nenhum agendamento futuro."
            items={upcoming}
            canCancel
            onCancel={(id) => cancel.mutate(id)}
          />
          {history.length > 0 && (
            <AppointmentList title="Histórico" items={history} onCancel={() => {}} />
          )}
        </>
      )}
    </section>
  );
}

interface AppointmentListProps {
  title: string;
  items: MyAppointment[];
  empty?: string;
  canCancel?: boolean;
  onCancel: (id: string) => void;
}

function AppointmentList({
  title,
  items,
  empty,
  canCancel = false,
  onCancel,
}: AppointmentListProps) {
  return (
    <div>
      <h2 className="mb-3 text-sm font-bold tracking-wide text-slate-500 uppercase">{title}</h2>
      {items.length ? (
        <ul className="space-y-3">
          {items.map((a) => (
            <AppointmentCard key={a.id} appointment={a} canCancel={canCancel} onCancel={onCancel} />
          ))}
        </ul>
      ) : (
        <p className="surface p-4 text-slate-500">{empty}</p>
      )}
    </div>
  );
}
