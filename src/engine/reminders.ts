// R14 follow-ups, R20 backup reminder.
import type { AppDay, Data, FollowUp } from './types';
import { appDay, diffDays } from './time';

export function dueFollowUps(data: Data, today: AppDay): FollowUp[] {
  return data.followUps.filter((f) => f.status === 'due' && f.dueDay <= today);
}

export const BACKUP_ACTIVE_DAYS = 5;
export const BACKUP_EVERY_DAYS = 21;

export function activeDays(data: Data): number {
  const days = new Set<string>([
    ...data.checkins.map((c) => c.day), ...data.sessions.map((s) => s.day), ...data.imageLogs.map((i) => i.day),
    ...data.journal.map((j) => appDay(new Date(j.at))), ...data.lookbacks.filter((l) => l.doneAt).map((l) => appDay(new Date(l.doneAt!))),
  ]);
  return days.size;
}

/** Shown after 5 active days with no export, or 21 days after the last export. */
export function backupDue(data: Data, lastExportAt: string | undefined, today: AppDay): 'first' | 'again' | null {
  if (!lastExportAt) return activeDays(data) >= BACKUP_ACTIVE_DAYS ? 'first' : null;
  return diffDays(appDay(new Date(lastExportAt)), today) >= BACKUP_EVERY_DAYS ? 'again' : null;
}
