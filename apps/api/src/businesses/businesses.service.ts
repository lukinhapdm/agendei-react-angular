import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { DashboardMetrics } from '@agendei/shared';
import type { AuthUser } from '../auth/auth.guard.js';
import { toHttpException } from '../supabase/supabase-error.js';
import { SupabaseService } from '../supabase/supabase.service.js';

// Mesmo recorte da vitrine do app web: negócio + serviços ativos + expediente
const PUBLIC_BUSINESS_SELECT = `
  id, name, slug, timezone, description, phone, phone_is_whatsapp, address, logo_url,
  services ( id, name, duration_min, price_cents ),
  working_hours ( weekday, start_time, end_time )
`;

@Injectable()
export class BusinessesService {
  constructor(private readonly supabase: SupabaseService) {}

  async findBySlug(slug: string) {
    const { data, error } = await this.supabase
      .forUser()
      .from('businesses')
      .select(PUBLIC_BUSINESS_SELECT)
      .eq('slug', slug)
      .eq('services.active', true)
      .order('name', { referencedTable: 'services' })
      .order('start_time', { referencedTable: 'working_hours' })
      .maybeSingle();

    if (error) throw toHttpException(error);
    if (!data) throw new NotFoundException('business_not_found');
    return data;
  }

  async availableSlots(businessId: string, serviceId: string, date: string) {
    const { data, error } = await this.supabase.forUser().rpc('get_available_slots', {
      p_business_id: businessId,
      p_service_id: serviceId,
      p_date: date,
    });

    if (error) throw toHttpException(error);
    return data;
  }

  async metrics(businessId: string, user: AuthUser): Promise<DashboardMetrics> {
    const client = this.supabase.forUser(user.accessToken);

    // A RPC usa o RLS e devolveria zeros para quem não é dono: barramos antes
    const { data: business, error: ownerError } = await client
      .from('businesses')
      .select('id')
      .eq('id', businessId)
      .eq('owner_id', user.id)
      .maybeSingle();
    if (ownerError) throw toHttpException(ownerError);
    if (!business) throw new ForbiddenException();

    const { data, error } = await client.rpc('get_dashboard_metrics', {
      p_business_id: businessId,
    });
    if (error) throw toHttpException(error);
    // jsonb chega como Json genérico; o formato é garantido pela RPC
    return data as unknown as DashboardMetrics;
  }
}
