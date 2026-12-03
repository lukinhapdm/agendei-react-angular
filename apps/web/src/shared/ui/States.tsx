import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

// Aviso de erro com botão opcional de tentar de novo
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="flex animate-fade-up flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
    >
      <Icon name="alert" className="size-6" />
      <p>{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-ghost py-2 text-red-700 dark:text-red-200">
          Tentar novamente
        </button>
      )}
    </div>
  );
}

// Estado vazio com ícone, título e conteúdo extra opcional
export function EmptyState({
  icon,
  title,
  children,
}: {
  icon: IconName;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex animate-fade-up flex-col items-center py-12 text-center">
      <span className="grid size-16 place-items-center rounded-3xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-200">
        <Icon name={icon} className="size-8" />
      </span>
      <h2 className="mt-4 text-lg font-bold">{title}</h2>
      {children}
    </div>
  );
}

// Mensagem de sucesso ou erro; use role="status" para avisos não urgentes
export function Alert({
  tone,
  children,
  role = 'alert',
}: {
  tone: 'success' | 'error';
  children: ReactNode;
  role?: 'alert' | 'status';
}) {
  const styles =
    tone === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200'
      : 'border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200';
  return (
    <div
      role={role}
      className={`flex animate-pop items-start gap-3 rounded-2xl border p-4 text-sm ${styles}`}
    >
      <Icon name={tone === 'success' ? 'check' : 'alert'} className="mt-0.5 size-5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
