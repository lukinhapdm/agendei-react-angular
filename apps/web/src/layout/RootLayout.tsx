import { Link, NavLink, Outlet, useNavigation } from 'react-router';
import { Icon } from '../shared/ui/Icon';
import { Logo } from '../shared/ui/Logo';
import { ThemeToggle } from '../shared/ui/ThemeToggle';
import { UserMenu } from './UserMenu';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
    isActive
      ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
  }`;

export function RootLayout() {
  const navigation = useNavigation();

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip">
      {/* Manchas de cor no fundo dão o tom vibrante sem atrapalhar a leitura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[32rem]"
      >
        <div className="absolute -top-40 -left-24 size-[28rem] animate-float rounded-full bg-brand-400/25 blur-3xl dark:bg-brand-600/25" />
        <div className="absolute -top-24 right-[-8rem] size-[24rem] animate-float rounded-full bg-accent-400/20 blur-3xl [animation-delay:-4s] dark:bg-accent-500/15" />
      </div>

      {navigation.state === 'loading' && (
        <div
          className="fixed inset-x-0 top-0 z-50 h-1 animate-shimmer bg-[linear-gradient(90deg,var(--color-brand-500),var(--color-accent-500),var(--color-sun-500),var(--color-brand-500))] bg-[length:200%_100%]"
          role="progressbar"
          aria-label="Carregando página"
        />
      )}

      <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-[oklch(0.15_0.03_290)]/70">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
          <Link to="/" aria-label="Agendei, página inicial" className="rounded-xl">
            <Logo />
          </Link>
          <nav className="flex items-center gap-1">
            <NavLink to="/meus-agendamentos" className={navLinkClass}>
              <Icon name="list" className="size-5 sm:size-4" />
              <span className="sr-only sm:not-sr-only">Meus agendamentos</span>
            </NavLink>
            <UserMenu linkClass={navLinkClass} />
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/60 py-8 text-center text-sm text-slate-500 dark:border-white/10">
        Feito com <span className="text-accent-500">♥</span> no{' '}
        <strong className="text-gradient">Agendei</strong>
      </footer>
    </div>
  );
}
