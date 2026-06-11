import type { SleepEntry } from '@/types';

/** Parse "HH:mm" (24h) to minutes from midnight. */
export function timeToMinutes(time: string): number {
  const parts = time.trim().split(':');
  const h = parseInt(parts[0] ?? '0', 10);
  const m = parseInt(parts[1] ?? '0', 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

/** Hours slept when wake is the morning after bedtime (handles crossing midnight). */
export function computeSleepHours(bedtime: string, wakeTime: string): number {
  const bed = timeToMinutes(bedtime);
  let wake = timeToMinutes(wakeTime);
  if (wake <= bed) wake += 24 * 60;
  const mins = wake - bed;
  return Math.round((mins / 60) * 10) / 10;
}

export function formatTime12(time: string): string {
  const mins = timeToMinutes(time);
  const h24 = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${period}`;
}

export function isValidTime(time: string): boolean {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return false;
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

/** 24h "HH:mm" from a Date (device local time). */
export function hhmmFromDate(date: Date): string {
  const h = date.getHours();
  const m = date.getMinutes();
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

/** Date at today with hours/minutes from "HH:mm", or noon if unset. */
export function hhmmToDate(hhmm: string | null): Date {
  const d = new Date();
  if (hhmm && isValidTime(hhmm)) {
    const [h, m] = hhmm.split(':').map((x) => parseInt(x, 10));
    d.setHours(h, m, 0, 0);
  } else {
    d.setHours(12, 0, 0, 0);
  }
  return d;
}

/** Wake date for "last night" log (YYYY-MM-DD). */
export function getWakeDateISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getEntryForDate(entries: SleepEntry[], dateISO: string): SleepEntry | undefined {
  const key = dateISO.slice(0, 10);
  return entries.find((e) => e.date && String(e.date).slice(0, 10) === key);
}

export interface SleepPatternSummary {
  avgHours: number | null;
  shortSleepNights: number;
  lateBedtimeNights: number;
  irregularSchedule: boolean;
  lastNightHours: number | null;
  lastBedtime: string | null;
  lastWakeTime: string | null;
}

const SHORT_SLEEP_H = 6;
const LATE_BEDTIME_MINS = 23 * 60; // after 11:00 PM

function sleepEntryTime(entry: SleepEntry): number {
  const raw = entry.date ?? '';
  const t = new Date(raw).getTime();
  return Number.isNaN(t) ? 0 : t;
}

export function analyzeSleepPatterns(entries: SleepEntry[], days = 7): SleepPatternSummary {
  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - days);

  const recent = [...entries]
    .filter((e) => e.date && sleepEntryTime(e) >= cutoff.getTime())
    .sort((a, b) => sleepEntryTime(b) - sleepEntryTime(a));

  if (recent.length === 0) {
    return {
      avgHours: null,
      shortSleepNights: 0,
      lateBedtimeNights: 0,
      irregularSchedule: false,
      lastNightHours: null,
      lastBedtime: null,
      lastWakeTime: null,
    };
  }

  const hoursList = recent.map((e) => e.hours);
  const avgHours = hoursList.reduce((a, b) => a + b, 0) / hoursList.length;
  const shortSleepNights = hoursList.filter((h) => h < SHORT_SLEEP_H).length;

  const withBedtime = recent.filter((e) => e.bedtime);
  const lateBedtimeNights = withBedtime.filter(
    (e) => timeToMinutes(e.bedtime!) >= LATE_BEDTIME_MINS
  ).length;

  let irregularSchedule = false;
  if (hoursList.length >= 3) {
    const mean = avgHours;
    const variance =
      hoursList.reduce((sum, h) => sum + (h - mean) ** 2, 0) / hoursList.length;
    irregularSchedule = Math.sqrt(variance) > 2;
  }

  const latest = recent[0];
  return {
    avgHours: Math.round(avgHours * 10) / 10,
    shortSleepNights,
    lateBedtimeNights,
    irregularSchedule,
    lastNightHours: latest.hours,
    lastBedtime: latest.bedtime ?? null,
    lastWakeTime: latest.wakeTime ?? null,
  };
}

/** Youth distress: poor sleep is a common early signal — used for copy & risk. */
export function getSleepDistressMessage(summary: SleepPatternSummary): string | null {
  if (summary.shortSleepNights >= 3) {
    return 'Several short nights recently — poor sleep often links to stress and low mood in young people.';
  }
  if (summary.avgHours != null && summary.avgHours < 6) {
    return 'Your average sleep is under 6 hours. Rest is important for emotional wellbeing.';
  }
  if (summary.lateBedtimeNights >= 4) {
    return 'Frequent late bedtimes can affect mood and focus over time.';
  }
  if (summary.irregularSchedule) {
    return 'Your sleep schedule has been uneven — consistency helps mental health.';
  }
  return null;
}
