import { vi } from 'vitest';
import type { SupabaseService } from './supabase/supabase.service.js';

/** Query builder falso: todo método encadeia e o await devolve `result`. */
export function queryMock(result: { data?: unknown; error?: unknown }) {
  const builder: Record<string, unknown> = {};
  for (const m of ['from', 'select', 'update', 'eq', 'order', 'maybeSingle']) {
    builder[m] = vi.fn(() => builder);
  }
  builder.rpc = vi.fn(() => Promise.resolve({ data: null, error: null, ...result }));
  builder.then = (resolve: (v: unknown) => void) => resolve({ data: null, error: null, ...result });
  return builder;
}

export function supabaseServiceMock(...clients: unknown[]) {
  const forUser = vi.fn();
  for (const client of clients) forUser.mockReturnValueOnce(client);
  return { service: { forUser } as unknown as SupabaseService, forUser };
}
