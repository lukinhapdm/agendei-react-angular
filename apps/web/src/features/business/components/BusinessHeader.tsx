import { Icon } from '../../../shared/ui/Icon';
import type { PublicBusiness } from '../data/business.repository';
import { isOpenNow } from './open-now';

function formatPhone(digits: string) {
  const rest = digits.slice(2);
  const split = rest.length === 9 ? 5 : 4;
  return `(${digits.slice(0, 2)}) ${rest.slice(0, split)}-${rest.slice(split)}`;
}

const chipClass =
  'inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3.5 py-2 text-sm font-medium transition hover:border-brand-300 hover:text-brand-700 active:scale-95 dark:border-white/10 dark:bg-white/5 dark:hover:text-brand-200';

export function BusinessHeader({ business }: { business: PublicBusiness }) {
  const { name, description, phone, phone_is_whatsapp, address, logo_url } = business;
  const open = isOpenNow(business.working_hours, business.timezone);
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <header className="surface animate-fade-up overflow-hidden">
      {/* Capa em gradiente com textura sutil */}
      <div className="bg-gradient-brand relative h-28 sm:h-36">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_120%,rgb(255_255_255/0.35),transparent_45%),radial-gradient(circle_at_90%_-20%,var(--color-sun-400),transparent_40%)] opacity-80" />
      </div>

      <div className="px-5 pb-6 sm:px-8">
        <div className="-mt-12 flex flex-wrap items-end justify-between gap-4 sm:-mt-14">
          {logo_url ? (
            <img
              src={logo_url}
              alt={`Logo de ${name}`}
              className="relative size-24 rounded-3xl border-4 border-white bg-white object-cover shadow-xl sm:size-28 dark:border-[oklch(0.2_0.03_290)]"
            />
          ) : (
            <span
              aria-hidden="true"
              className="relative grid size-24 place-items-center rounded-3xl border-4 border-white bg-slate-900 text-3xl font-extrabold text-white shadow-xl sm:size-28 dark:border-[oklch(0.2_0.03_290)]"
            >
              {initials}
            </span>
          )}
          {open !== null && (
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${
                open
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
              }`}
            >
              <span
                className={`size-2 rounded-full ${open ? 'animate-pulse bg-emerald-500' : 'bg-slate-400'}`}
              />
              {open ? 'Aberto agora' : 'Fechado agora'}
            </span>
          )}
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{name}</h1>

        {description && (
          <p className="mt-3 max-w-2xl whitespace-pre-line text-pretty text-slate-600 dark:text-slate-300">
            {description}
          </p>
        )}

        {(phone || address) && (
          <div className="mt-5 flex flex-wrap gap-2">
            {phone &&
              (phone_is_whatsapp ? (
                <a
                  href={`https://wa.me/55${phone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${chipClass} border-emerald-200 text-emerald-700 hover:border-emerald-400 hover:text-emerald-800 dark:border-emerald-500/30 dark:text-emerald-300`}
                >
                  <Icon name="phone" className="size-4" />
                  {formatPhone(phone)} (WhatsApp)
                </a>
              ) : (
                <a href={`tel:+55${phone}`} className={chipClass}>
                  <Icon name="phone" className="size-4" />
                  {formatPhone(phone)}
                </a>
              ))}
            {address && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={chipClass}
              >
                <Icon name="pin" className="size-4 shrink-0" />
                <span className="line-clamp-1">{address}</span>
              </a>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
