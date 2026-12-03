import { Icon } from '../../../shared/ui/Icon';

// Etapas do fluxo de agendamento, na ordem exibida
const STEPS = ['Serviço', 'Horário', 'Confirmar'];

// Indicador de progresso; current é o índice da etapa atual (0 a 2)
export function Stepper({ current }: { current: number }) {
  return (
    <ol
      className="flex items-center gap-2 text-xs font-semibold"
      aria-label="Etapas do agendamento"
    >
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li
            key={label}
            className="flex flex-1 items-center gap-2"
            aria-current={active ? 'step' : undefined}
          >
            <span
              className={`grid size-7 shrink-0 place-items-center rounded-full transition ${
                done || active
                  ? 'bg-gradient-brand text-white shadow-md shadow-brand-600/30'
                  : 'bg-slate-200 text-slate-500 dark:bg-white/10 dark:text-slate-400'
              } ${active ? 'ring-4 ring-brand-500/20' : ''}`}
            >
              {done ? <Icon name="check" className="size-4" /> : i + 1}
            </span>
            <span className={active ? 'text-slate-900 dark:text-white' : 'text-slate-500'}>
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <span
                className={`h-0.5 flex-1 rounded-full ${done ? 'bg-brand-500' : 'bg-slate-200 dark:bg-white/10'}`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
