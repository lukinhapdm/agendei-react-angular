import { Injectable, NotFoundException } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.guard.js';
import { toHttpException } from '../supabase/supabase-error.js';
import { SupabaseService } from '../supabase/supabase.service.js';
import type { CreateAppointmentDto } from './dto/create-appointment.dto.js';

@Injectable()
export class AppointmentsService {
  constructor(private readonly supabase: SupabaseService) {}

  async book(dto: CreateAppointmentDto, user: AuthUser) {
    // A RPC valida o slot com lock e grava o cliente a partir do JWT
    const { data, error } = await this.supabase.forUser(user.accessToken).rpc('book_appointment', {
      p_service_id: dto.service_id,
      p_starts_at: dto.starts_at,
      p_notes: dto.notes?.trim() || undefined,
    });

    if (error) throw toHttpException(error);
    return data;
  }

  async listMine(user: AuthUser) {
    const { data, error } = await this.supabase
      .forUser(user.accessToken)
      .from('appointments')
      .select(
        `id, starts_at, ends_at, status, notes,
         service:services ( name, duration_min, price_cents ),
         business:businesses ( name, slug, timezone )`,
      )
      .eq('customer_id', user.id)
      .order('starts_at');

    if (error) throw toHttpException(error);
    return data;
  }

  async cancel(id: string, user: AuthUser): Promise<void> {
    const { data, error } = await this.supabase
      .forUser(user.accessToken)
      .from('appointments')
      .update({ status: 'cancelled' })
      .eq('id', id)
      .select('id');

    if (error) throw toHttpException(error);
    // O RLS barra o update sem erro: 0 linhas = não existe ou não é do usuário
    if (!data.length) throw new NotFoundException('appointment_not_found');
  }
}
