// Calendar files (.ics). Downloaded, never pushed.
import type { AppDay } from './types';

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const fold = (line: string) => {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) { out.push(rest.slice(0, 74)); rest = ' ' + rest.slice(74); }
  out.push(rest);
  return out.join('\r\n');
};
const dt = (day: AppDay, hhmm: string) => `${day.replace(/-/g, '')}T${hhmm.replace(':', '')}00`;
const stampNow = (now: Date) => now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');

export interface IcsEvent { uid: string; day: AppDay; time: string; minutes?: number; summary: string; description?: string; daily?: boolean }

export function buildIcs(events: IcsEvent[], now: Date): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//After the Laugh//EN', 'CALSCALE:GREGORIAN'];
  for (const e of events) {
    const [h, m] = e.time.split(':').map(Number);
    const endMin = h * 60 + m + (e.minutes ?? 15);
    const endTime = `${String(Math.floor(endMin / 60) % 24).padStart(2, '0')}:${String(endMin % 60).padStart(2, '0')}`;
    lines.push('BEGIN:VEVENT', `UID:${e.uid}@after-the-laugh`, `DTSTAMP:${stampNow(now)}`,
      `DTSTART:${dt(e.day, e.time)}`, `DTEND:${dt(e.day, endTime)}`, fold(`SUMMARY:${esc(e.summary)}`));
    if (e.description) lines.push(fold(`DESCRIPTION:${esc(e.description)}`));
    if (e.daily) lines.push('RRULE:FREQ=DAILY');
    lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', fold(`DESCRIPTION:${esc(e.summary)}`), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}
