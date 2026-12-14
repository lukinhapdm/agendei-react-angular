import { Injectable } from '@nestjs/common';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@agendei/shared';
import { loadEnv } from '../config/env.js';

export type Supabase = SupabaseClient<Database>;

@Injectable()
export class SupabaseService {
  private readonly env = loadEnv();
  // Cliente anônimo reaproveitado entre requisições (sem sessão de usuário)
  private readonly anon = this.create();

  /** Cliente que age como o usuário do token: o RLS do banco continua valendo. */
  forUser(accessToken?: string): Supabase {
    return accessToken ? this.create(accessToken) : this.anon;
  }

  private create(accessToken?: string): Supabase {
    return createClient<Database>(this.env.SUPABASE_URL, this.env.SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : undefined,
    });
  }
}
