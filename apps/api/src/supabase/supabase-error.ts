import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

interface DbError {
  code?: string;
  message: string;
}

const logger = new Logger('Supabase');

// Exceções lançadas pelas RPCs (raise exception '<código>')
const RPC_ERRORS: Record<string, () => HttpException> = {
  slot_unavailable: () => new ConflictException('slot_unavailable'),
  service_not_found: () => new NotFoundException('service_not_found'),
  not_authenticated: () => new UnauthorizedException('not_authenticated'),
};

/** Traduz erros do PostgREST/Postgres em respostas HTTP. */
export function toHttpException(error: DbError): HttpException {
  const rpc = Object.keys(RPC_ERRORS).find((code) => error.message.includes(code));
  if (rpc) return RPC_ERRORS[rpc]();

  switch (error.code) {
    case '22P02': // texto inválido para o tipo (ex.: uuid)
    case '22007': // data/hora inválida
    case '23514': // check constraint
      return new BadRequestException(error.message);
    case '23P01': // exclusion constraint: horário sobreposto
      return new ConflictException('slot_unavailable');
    case '42501': // permissão negada
      return new ForbiddenException();
    case 'PGRST116': // .single() sem linha
      return new NotFoundException();
    default:
      logger.error(`${error.code ?? 'sem código'}: ${error.message}`);
      return new InternalServerErrorException();
  }
}
