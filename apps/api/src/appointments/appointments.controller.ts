import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Auth } from '../auth/auth.js';
import type { AuthUser } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { AppointmentsService } from './appointments.service.js';
import { CreateAppointmentDto } from './dto/create-appointment.dto.js';

@ApiTags('appointments')
@Auth()
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointments: AppointmentsService) {}

  @Post()
  @ApiOperation({ summary: 'Agenda um horário para o usuário logado' })
  @ApiCreatedResponse()
  @ApiConflictResponse({ description: 'slot_unavailable' })
  @ApiNotFoundResponse({ description: 'service_not_found' })
  book(@Body() dto: CreateAppointmentDto, @CurrentUser() user: AuthUser) {
    return this.appointments.book(dto, user);
  }

  @Get('me')
  @ApiOperation({ summary: 'Agendamentos do usuário logado' })
  @ApiOkResponse()
  listMine(@CurrentUser() user: AuthUser) {
    return this.appointments.listMine(user);
  }

  @Patch(':id/cancel')
  @HttpCode(204)
  @ApiOperation({ summary: 'Cancela um agendamento do usuário logado' })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ description: 'appointment_not_found' })
  cancel(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.appointments.cancel(id, user);
  }
}
