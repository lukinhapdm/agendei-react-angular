import { Injectable, inject, signal } from '@angular/core';
import type { Tables, TablesInsert, TablesUpdate } from '@agendei/shared';
import { SupabaseService } from '../supabase/supabase.service';
import { AuthService } from '../auth/auth.service';

export type Business = Tables<'businesses'>;
export type NewBusiness = Omit<TablesInsert<'businesses'>, 'owner_id'>;

// Estado do negócio do dono logado, compartilhado por todas as features
@Injectable({ providedIn: 'root' })
export class BusinessStore {
  private readonly supabase = inject(SupabaseService).client;
  private readonly auth = inject(AuthService);

  readonly business = signal<Business | null>(null);
  // Evita refazer a consulta a cada navegação, mas recarrega se o usuário mudar
  private loadedForUserId: string | null = null;

  async ensureLoaded(): Promise<Business | null> {
    // Guards da mesma rota rodam em paralelo; sem isto o usuário ainda pode estar indefinido
    await this.auth.ready;
    const userId = this.auth.user()?.id ?? null;
    if (!userId) {
      this.business.set(null);
      this.loadedForUserId = null;
      return null;
    }
    if (this.loadedForUserId === userId) return this.business();

    const { data, error } = await this.supabase
      .from('businesses')
      .select('*')
      .eq('owner_id', userId)
      .maybeSingle();
    if (error) throw error;

    this.business.set(data);
    this.loadedForUserId = userId;
    return data;
  }

  async create(input: NewBusiness): Promise<Business> {
    const ownerId = this.auth.user()?.id;
    if (!ownerId) throw new Error('not_authenticated');

    const { data, error } = await this.supabase
      .from('businesses')
      .insert({ ...input, owner_id: ownerId })
      .select()
      .single();
    // 23505 = unique_violation (slug já usado)
    if (error) throw new Error(error.code === '23505' ? 'slug_taken' : error.message);

    this.business.set(data);
    this.loadedForUserId = ownerId;
    return data;
  }

  async update(changes: BusinessProfileChanges): Promise<Business> {
    const id = this.requireBusinessId();
    const { data, error } = await this.supabase
      .from('businesses')
      .update(changes)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;

    this.business.set(data);
    return data;
  }

  // Envia a logo para o Storage e devolve a URL pública; o nome muda a cada envio para furar o cache
  async uploadLogo(file: File): Promise<string> {
    const id = this.requireBusinessId();
    const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
    const path = `${id}/logo-${Date.now()}.${ext}`;

    const { error } = await this.supabase.storage
      .from(LOGO_BUCKET)
      .upload(path, file, { contentType: file.type });
    if (error) throw error;

    return this.supabase.storage.from(LOGO_BUCKET).getPublicUrl(path).data.publicUrl;
  }

  // Remove arquivos antigos da pasta do negócio, mantendo só a logo atual
  async cleanupLogos(keepUrl: string | null): Promise<void> {
    const id = this.requireBusinessId();
    const bucket = this.supabase.storage.from(LOGO_BUCKET);
    const { data } = await bucket.list(id);
    const stale = (data ?? [])
      .map((f) => `${id}/${f.name}`)
      .filter((path) => !keepUrl?.endsWith(path));
    if (stale.length) await bucket.remove(stale);
  }

  private requireBusinessId(): string {
    const id = this.business()?.id;
    if (!id) throw new Error('no_business');
    return id;
  }
}

const LOGO_BUCKET = 'business-logos';

export type BusinessProfileChanges = Pick<
  TablesUpdate<'businesses'>,
  'name' | 'timezone' | 'description' | 'phone' | 'phone_is_whatsapp' | 'address' | 'logo_url'
>;
