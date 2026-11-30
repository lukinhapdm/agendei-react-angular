import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section className="animate-fade-up py-20 text-center">
      <p className="text-gradient text-7xl font-extrabold">404</p>
      <h1 className="mt-4 text-2xl font-bold">Página não encontrada</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">
        O link pode estar errado ou ter expirado.
      </p>
      <Link to="/" className="btn-primary mt-8">
        Voltar para o início
      </Link>
    </section>
  );
}
