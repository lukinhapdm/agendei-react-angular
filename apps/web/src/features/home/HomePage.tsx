import { Link } from 'react-router';
import { Icon, type IconName } from '../../shared/ui/Icon';

// Passos do "como funciona" exibidos na home
const STEPS: { icon: IconName; title: string; text: string }[] = [
  { icon: 'sparkles', title: 'Escolha o serviço', text: 'Veja preços e duração antes de decidir.' },
  { icon: 'calendar', title: 'Pegue um horário', text: 'Só aparecem horários realmente livres.' },
  { icon: 'check', title: 'Pronto!', text: 'Confirmação na hora, sem ligação nem espera.' },
];

// Página inicial: apresentação e link para o negócio de exemplo
export function HomePage() {
  return (
    <div className="space-y-16 py-6 sm:py-12">
      <section className="mx-auto max-w-2xl animate-fade-up text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-3 py-1 text-xs font-semibold text-brand-700 backdrop-blur dark:border-brand-500/30 dark:bg-white/5 dark:text-brand-200">
          <Icon name="zap" className="size-3.5 text-sun-500" />
          Agendamento online em segundos
        </span>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-balance sm:text-6xl">
          Seu horário, <span className="text-gradient">do seu jeito.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-lg text-pretty text-slate-600 dark:text-slate-300">
          Escolha o serviço, veja os horários livres e confirme na hora. Sem fila, sem ligação.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/b/barbearia-demo" className="btn-primary w-full px-7 sm:w-auto">
            Ver negócio de exemplo
          </Link>
          <Link to="/meus-agendamentos" className="btn-ghost w-full sm:w-auto">
            Meus agendamentos <Icon name="arrowRight" className="size-4" />
          </Link>
        </div>
      </section>

      <ol className="grid gap-4 sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <li
            key={step.title}
            style={{ animationDelay: `${150 + i * 100}ms` }}
            className="surface group animate-fade-up p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-600/10"
          >
            <span className="bg-gradient-brand grid size-12 place-items-center rounded-2xl text-white shadow-lg shadow-brand-600/30 transition group-hover:rotate-6">
              <Icon name={step.icon} className="size-6" />
            </span>
            <h2 className="mt-4 font-bold">
              <span className="text-slate-400">{i + 1}.</span> {step.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
