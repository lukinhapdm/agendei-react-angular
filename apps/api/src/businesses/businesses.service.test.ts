import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { queryMock, supabaseServiceMock } from '../test-utils.js';
import { BusinessesService } from './businesses.service.js';

const user = { id: 'owner-1', accessToken: 'token' };

describe('BusinessesService', () => {
  it('404 quando o slug não existe', async () => {
    const { service } = supabaseServiceMock(queryMock({ data: null }));
    await expect(new BusinessesService(service).findBySlug('nada')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('métricas: 403 para quem não é dono', async () => {
    const client = queryMock({ data: null });
    const { service } = supabaseServiceMock(client);

    await expect(new BusinessesService(service).metrics('b1', user)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(client.eq).toHaveBeenCalledWith('owner_id', 'owner-1');
    expect(client.rpc).not.toHaveBeenCalled();
  });

  it('métricas: chama a RPC para o dono', async () => {
    const client = queryMock({ data: { id: 'b1' } });
    const { service } = supabaseServiceMock(client);

    await new BusinessesService(service).metrics('b1', user);
    expect(client.rpc).toHaveBeenCalledWith('get_dashboard_metrics', { p_business_id: 'b1' });
  });
});
