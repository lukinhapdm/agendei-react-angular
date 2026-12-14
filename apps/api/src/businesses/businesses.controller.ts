import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import {
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Auth } from '../auth/auth.js';
import type { AuthUser } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { BusinessesService } from './businesses.service.js';
import { SlotsQueryDto } from './dto/slots-query.dto.js';

@ApiTags('businesses')
@Controller('businesses')
export class BusinessesController {
  constructor(private readonly businesses: BusinessesService) {}

  @Get(':slug')
  @ApiOperation({ summary: 'Página pública do negócio com serviços ativos e expediente' })
  @ApiOkResponse()
  @ApiNotFoundResponse({ description: 'business_not_found' })
  findBySlug(@Param('slug') slug: string) {
    return this.businesses.findBySlug(slug);
  }

  @Get(':businessId/slots')
  @ApiOperation({ summary: 'Horários livres de um serviço num dia' })
  @ApiOkResponse()
  slots(@Param('businessId', ParseUUIDPipe) businessId: string, @Query() query: SlotsQueryDto) {
    return this.businesses.availableSlots(businessId, query.service_id, query.date);
  }

  @Get(':businessId/metrics')
  @Auth()
  @ApiOperation({ summary: 'Métricas do painel (somente o dono do negócio)' })
  @ApiOkResponse()
  @ApiForbiddenResponse({ description: 'O usuário não é dono do negócio' })
  metrics(@Param('businessId', ParseUUIDPipe) businessId: string, @CurrentUser() user: AuthUser) {
    return this.businesses.metrics(businessId, user);
  }
}
