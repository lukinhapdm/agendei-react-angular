import { Logger } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { toHttpException } from './supabase-error.js';

describe('toHttpException', () => {
  Logger.overrideLogger(false);

  it.each([
    [{ message: 'slot_unavailable' }, 409],
    [{ message: 'service_not_found' }, 404],
    [{ message: 'not_authenticated' }, 401],
    [{ code: '22P02', message: 'invalid input syntax for type uuid' }, 400],
    [{ code: '23P01', message: 'appointments_no_overlap' }, 409],
    [{ code: '42501', message: 'permission denied' }, 403],
    [{ code: 'PGRST116', message: 'no rows' }, 404],
    [{ code: 'XX000', message: 'boom' }, 500],
  ])('%o vira HTTP %i', (error, status) => {
    expect(toHttpException(error).getStatus()).toBe(status);
  });
});
