import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, Matches } from 'class-validator';

export class SlotsQueryDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  service_id: string;

  @ApiProperty({ example: '2026-12-15', description: 'Dia no fuso do negócio (YYYY-MM-DD)' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date deve estar no formato YYYY-MM-DD' })
  date: string;
}
