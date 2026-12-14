import { Module } from '@nestjs/common';
import { AppointmentsModule } from './appointments/appointments.module.js';
import { BusinessesModule } from './businesses/businesses.module.js';
import { HealthController } from './health/health.controller.js';
import { SupabaseModule } from './supabase/supabase.module.js';

@Module({
  imports: [SupabaseModule, BusinessesModule, AppointmentsModule],
  controllers: [HealthController],
})
export class AppModule {}
