import { ConflictException, NotFoundException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { queryMock, supabaseServiceMock } from '../test-utils.js';
import { AppointmentsService } from './appointments.service.js';

const user = { id: 'user-1', accessToken: 'token' };

describe('AppointmentsService', () => {
  it('agenda com o token do usuário e limpa notas vazias', async () => {
    const client = queryMock({ data: { id: 'a1' } });
    const { service, forUser } = supabaseServiceMock(client);

    const result = await new AppointmentsService(service).book(
      { service_id: 's1', starts_at: '2026-12-15T13:00:00Z', notes: '  ' },
      user,
    );

    expect(result).toEqual({ id: 'a1' });
    expect(forUser).toHaveBeenCalledWith('token');
    expect(client.rpc).toHaveBeenCalledWith('book_appointment', {
      p_service_id: 's1',
      p_starts_at: '2026-12-15T13:00:00Z',
      p_notes: undefined,
    });
  });

  it('converte slot ocupado em 409', async () => {
    const { service } = supabaseServiceMock(queryMock({ error: { message: 'slot_unavailable' } }));
    await expect(
      new AppointmentsService(service).book({ service_id: 's1', starts_at: 'x' }, user),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('cancelamento barrado pelo RLS (0 linhas) vira 404', async () => {
    const { service } = supabaseServiceMock(queryMock({ data: [] }));
    await expect(new AppointmentsService(service).cancel('a1', user)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('cancela quando o update afeta a linha', async () => {
    const { service } = supabaseServiceMock(queryMock({ data: [{ id: 'a1' }] }));
    await expect(new AppointmentsService(service).cancel('a1', user)).resolves.toBeUndefined();
  });
});
