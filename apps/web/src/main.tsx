import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { router } from './app/router';
import { AuthProvider } from './core/auth/AuthProvider';
import { queryClient } from './core/query/query-client';
import { ThemeProvider } from './core/theme/ThemeProvider';
import './index.css';

// Ordem dos providers: cache de dados > sessão > tema > rotas
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider>
          <RouterProvider router={router} />
        </ThemeProvider>
      </AuthProvider>
      {/* Painel de debug do React Query; só aparece em desenvolvimento */}
      <ReactQueryDevtools />
    </QueryClientProvider>
  </StrictMode>,
);
