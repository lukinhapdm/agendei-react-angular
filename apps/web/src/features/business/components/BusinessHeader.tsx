import type { PublicBusiness } from '../data/business.repository';

function formatPhone(digits: string) {
  const rest = digits.slice(2);
  const split = rest.length === 9 ? 5 : 4;
  return `(${digits.slice(0, 2)}) ${rest.slice(0, split)}-${rest.slice(split)}`;
}

export function BusinessHeader({ business }: { business: PublicBusiness }) {
  const { name, description, phone, phone_is_whatsapp, address, logo_url } = business;

  return (
    <header className="space-y-4">
      <div className="flex items-center gap-4">
        {logo_url && (
          <img
            src={logo_url}
            alt={`Logo de ${name}`}
            className="h-20 w-20 shrink-0 rounded-xl border border-slate-200 object-cover dark:border-slate-700"
          />
        )}
        <h1 className="text-3xl font-bold">{name}</h1>
      </div>

      {description && (
        <p className="whitespace-pre-line text-slate-600 dark:text-slate-300">{description}</p>
      )}

      {(phone || address) && (
        <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
          {phone && (
            <li>
              <span aria-hidden="true">📞 </span>
              {phone_is_whatsapp ? (
                <a
                  href={`https://wa.me/55${phone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-600 hover:underline"
                >
                  {formatPhone(phone)} (WhatsApp)
                </a>
              ) : (
                <a href={`tel:+55${phone}`} className="text-brand-600 hover:underline">
                  {formatPhone(phone)}
                </a>
              )}
            </li>
          )}
          {address && (
            <li>
              <span aria-hidden="true">📍 </span>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                {address}
              </a>
            </li>
          )}
        </ul>
      )}
    </header>
  );
}
