import { formatInZone, type BookingFormOutput } from '@agendei/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { useAuth } from '../../core/auth/auth-context';
import { formatDuration, formatPrice } from '../../shared/lib/format';
import { appointmentKeys } from '../appointments/data/appointments.queries';
import { businessBySlugQuery, businessKeys } from '../business/data/business.queries';
import { profileKeys, ownProfileQuery } from '../profile/data/profile.queries';
import { updateOwnProfile } from '../profile/data/profile.repository';
import { Icon } from '../../shared/ui/Icon';
import { Alert, EmptyState, ErrorState } from '../../shared/ui/States';
import { BookingForm } from './components/BookingForm';
import { Stepper } from './components/Stepper';
import { BookingError, bookAppointment } from './data/booking.repository';

const ERROR_MESSAGES = {
  slot_unavailable: 'Esse horário acabou de ser reservado por outra pessoa. Escolha outro.',
  service_not_found: 'Este serviço não está mais disponível.',
  unknown: 'Não foi possível confirmar. Tente novamente.',
};

export function ConfirmPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // O loader requireAuth garante a sessão antes desta página montar
  const userId = useAuth().session?.user.id ?? '';

  const businessQuery = useQuery(businessBySlugQuery(slug));
  const profileQuery = useQuery({ ...ownProfileQuery(userId), enabled: !!userId });

  const business = businessQuery.data;
  const service = business?.services.find((s) => s.id === params.get('servico'));
  const slot = params.get('horario');

  const booking = useMutation({
    mutationFn: async (values: BookingFormOutput) => {
      await updateOwnProfile(userId, { full_name: values.fullName, phone: values.phone });
      return bookAppointment(service!.id, slot!, values.notes);
    },
    onSuccess: () => {
      // Horários livres e "meus agendamentos" ficaram desatualizados
      queryClient.invalidateQueries({ queryKey: businessKeys.all });
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
      queryClient.invalidateQueries({ queryKey: profileKeys.own(userId) });
      navigate('/meus-agendamentos', { state: { booked: true } });
    },
  });

  if (businessQuery.isPending || profileQuery.isPending) {
    return (
      <div className="mx-auto max-w-md space-y-4" aria-label="Carregando">
        <div className="skeleton h-44" />
        <div className="skeleton h-64" />
      </div>
    );
  }
  if (businessQuery.isError || profileQuery.isError) {
    return <ErrorState message="Não foi possível carregar os dados. Recarregue a página." />;
  }

  if (!business || !service || !slot) {
    return (
      <EmptyState icon="calendar" title="Agendamento incompleto">
        <Link to={`/b/${slug}`} className="btn-primary mt-6">
          Escolher serviço e horário
        </Link>
      </EmptyState>
    );
  }

  const backParams = new URLSearchParams(params);
  backParams.delete('horario');
  const backTo = `/b/${slug}/agendar?${backParams}`;
  const errorCode = booking.error instanceof BookingError ? booking.error.code : 'unknown';

  return (
    <article className="mx-auto max-w-md space-y-6">
      <title>{`Confirmar agendamento · ${business.name}`}</title>
      <Stepper current={2} />
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold">Confirmar agendamento</h1>
        <Link to={backTo} className="btn-ghost shrink-0 px-3 py-2 text-sm">
          <Icon name="arrowLeft" className="size-4" /> Trocar horário
        </Link>
      </header>

      {/* Resumo em formato de "ticket" */}
      <div className="bg-gradient-brand relative animate-fade-up overflow-hidden rounded-3xl p-5 text-white shadow-xl shadow-brand-600/30">
        <div className="absolute -top-10 -right-10 size-40 rounded-full bg-white/15 blur-2xl" />
        <p className="text-sm text-white/75">{business.name}</p>
        <p className="mt-1 text-xl font-extrabold">{service.name}</p>
        <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-dashed border-white/30 pt-4 text-sm">
          <div className="col-span-2">
            <dt className="text-white/70">Quando</dt>
            <dd className="font-bold first-letter:uppercase">
              {formatInZone(slot, business.timezone, "EEE, dd/MM 'às' HH:mm")}
            </dd>
          </div>
          <div className="text-right">
            <dt className="text-white/70">Valor</dt>
            <dd className="font-bold">{formatPrice(service.price_cents)}</dd>
          </div>
          <div className="col-span-3">
            <dt className="sr-only">Duração</dt>
            <dd className="inline-flex items-center gap-1 text-white/80">
              <Icon name="clock" className="size-4" /> {formatDuration(service.duration_min)}
            </dd>
          </div>
        </dl>
      </div>

      {booking.isError && (
        <Alert tone="error">
          {ERROR_MESSAGES[errorCode]}{' '}
          {errorCode === 'slot_unavailable' && (
            <Link to={backTo} className="font-bold underline">
              Ver horários livres
            </Link>
          )}
        </Alert>
      )}

      <div className="surface animate-fade-up p-5 [animation-delay:100ms]">
        <BookingForm
          defaultValues={{
            fullName: profileQuery.data?.full_name ?? '',
            phone: profileQuery.data?.phone ?? '',
            notes: '',
          }}
          isSubmitting={booking.isPending}
          onSubmit={(values) => booking.mutate(values)}
        />
      </div>
    </article>
  );
}
