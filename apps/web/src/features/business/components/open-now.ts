import { formatInZone, todayInZone, trimSeconds } from '@agendei/shared';
import { weekdayOf } from '../../../shared/lib/date';
import type { PublicWorkingHour } from '../data/business.repository';

// Diz se o negócio está aberto agora no fuso dele; null quando não há expediente cadastrado
export function isOpenNow(hours: PublicWorkingHour[], timeZone: string): boolean | null {
  if (!hours.length) return null;
  const weekday = weekdayOf(todayInZone(timeZone));
  const now = formatInZone(new Date().toISOString(), timeZone, 'HH:mm');
  return hours.some(
    (h) =>
      h.weekday === weekday && trimSeconds(h.start_time) <= now && now < trimSeconds(h.end_time),
  );
}
