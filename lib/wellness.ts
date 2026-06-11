import type { WellnessData, RiskLevel, MoodEntry, JournalEntry, SleepEntry } from '@/types';
import { useMoodStore } from '@/store/mood-store';
import { useJournalStore } from '@/store/journal-store';
import { useSleepStore } from '@/store/sleep-store';
import { useNotificationStore } from '@/store/notification-store';
import { analyzeSleepPatterns } from '@/lib/sleep-utils';

/** Matches wellness UI copy ("last 14 days"). */
export const WELLNESS_ANALYSIS_DAYS = 14;

function daysAgo(n: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

function entryTimestamp(entry: { date?: string; timestamp?: string; createdAt?: string }): number {
  const raw = entry.date ?? entry.timestamp ?? entry.createdAt ?? '';
  if (!raw) return 0;
  const t = new Date(raw).getTime();
  return Number.isNaN(t) ? 0 : t;
}

function filterByLastDays<T extends { date?: string; timestamp?: string; createdAt?: string }>(
  entries: T[],
  days: number
): T[] {
  const cutoff = daysAgo(days).getTime();
  return entries.filter((e) => entryTimestamp(e) >= cutoff);
}

function countUniqueDaysInPeriod(
  entries: { date?: string; timestamp?: string; createdAt?: string }[],
  days: number
): number {
  const cutoff = daysAgo(days).getTime();
  const keys = new Set<string>();
  for (const e of entries) {
    const t = entryTimestamp(e);
    if (t >= cutoff) {
      keys.add(new Date(t).toISOString().slice(0, 10));
    }
  }
  return keys.size;
}

const DISTRESS_SCORES: Record<string, number> = {
  happy: 1,
  excited: 1,
  calm: 2,
  tired: 3,
  okay: 3,
  anxious: 4,
  sad: 4,
  angry: 5,
  stressed: 5,
};

export function formatMoodDistressLabel(avg: number | null): string {
  if (avg == null) return '—';
  if (avg < 2.3) return 'Mostly calm';
  if (avg < 3.2) return 'Mixed';
  if (avg < 4) return 'Some stress';
  return 'Elevated';
}

export function getWellnessData(
  moodEntriesInput?: MoodEntry[],
  journalEntriesInput?: (JournalEntry & { date?: string })[],
  sleepEntriesInput?: SleepEntry[]
): WellnessData {
  const period = WELLNESS_ANALYSIS_DAYS;

  const moodEntries = moodEntriesInput ?? useMoodStore.getState().getEntries();
  const journalEntries = journalEntriesInput ?? useJournalStore.getState().getEntries();
  const sleepEntries = sleepEntriesInput ?? useSleepStore.getState().getEntries();

  const moodsInPeriod = filterByLastDays(moodEntries, period).sort(
    (a, b) => entryTimestamp(b) - entryTimestamp(a)
  );
  const journalsInPeriod = filterByLastDays(journalEntries, period);
  const sleepInPeriod = filterByLastDays(sleepEntries, period);

  const moodLogDaysInPeriod = countUniqueDaysInPeriod(moodEntries, period);
  const journalLogDaysInPeriod = countUniqueDaysInPeriod(journalEntries, period);
  const sleepEntriesCount = sleepInPeriod.length;

  const moodFrequencyPerWeek =
    period > 0 ? Math.round((moodLogDaysInPeriod / period) * 7 * 10) / 10 : 0;
  const journalFrequencyPerWeek =
    period > 0 ? Math.round((journalLogDaysInPeriod / period) * 7 * 10) / 10 : 0;

  const avgMoodDistressScore =
    moodsInPeriod.length > 0
      ? Math.round(
          (moodsInPeriod.reduce((sum, e) => sum + (DISTRESS_SCORES[e.mood] ?? 3), 0) /
            moodsInPeriod.length) *
            10
        ) / 10
      : null;

  const sleepPatterns = analyzeSleepPatterns(sleepEntries, period);
  const avgSleepHours = sleepPatterns.avgHours;

  const trackedDays = new Set<string>();
  for (const e of [...moodEntries, ...journalEntries, ...sleepEntries]) {
    const t = entryTimestamp(e);
    if (t >= daysAgo(period).getTime()) {
      trackedDays.add(new Date(t).toISOString().slice(0, 10));
    }
  }
  const daysWithData = trackedDays.size;

  const hasSufficientData =
    moodLogDaysInPeriod >= 2 ||
    sleepEntriesCount >= 2 ||
    journalLogDaysInPeriod >= 1 ||
    daysWithData >= 3;

  let riskScore = 0;

  if (hasSufficientData) {
    if (avgMoodDistressScore != null && avgMoodDistressScore >= 4) riskScore += 35;
    else if (avgMoodDistressScore != null && avgMoodDistressScore >= 3.2) riskScore += 20;

    if (moodLogDaysInPeriod < 3) riskScore += 10;

    if (journalLogDaysInPeriod < 1) riskScore += 10;

    if (avgSleepHours != null && avgSleepHours < 6) riskScore += 25;
    else if (avgSleepHours != null && avgSleepHours < 7) riskScore += 12;

    if (sleepPatterns.shortSleepNights >= 3) riskScore += 15;
    else if (sleepPatterns.shortSleepNights >= 2) riskScore += 8;

    if (sleepPatterns.lateBedtimeNights >= 4) riskScore += 10;
    if (sleepPatterns.irregularSchedule) riskScore += 10;
  }

  riskScore = Math.min(100, riskScore);

  const riskLevel: RiskLevel =
    !hasSufficientData ? 'low' : riskScore >= 50 ? 'high' : riskScore >= 25 ? 'medium' : 'low';

  const recommendations: WellnessData['recommendations'] = [];

  if (!hasSufficientData) {
    if (moodLogDaysInPeriod === 0) {
      recommendations.push({
        id: 'start-mood',
        title: 'Log your mood on Home',
        description: 'Tap how you feel today — we need a few check-ins to estimate patterns.',
        priority: 1,
        category: 'mood',
      });
    }
    if (sleepEntriesCount === 0) {
      recommendations.push({
        id: 'start-sleep',
        title: 'Log your sleep',
        description: 'Add bedtime and wake time on Home or below to include rest in your picture.',
        priority: 2,
        category: 'sleep',
      });
    }
    if (journalLogDaysInPeriod === 0) {
      recommendations.push({
        id: 'start-journal',
        title: 'Try a journal entry',
        description: 'Writing even once helps us understand stress alongside mood and sleep.',
        priority: 3,
        category: 'journal',
      });
    }
  } else {
    if (moodLogDaysInPeriod < 4) {
      recommendations.push({
        id: 'log-mood',
        title: 'Log your mood more often',
        description: `You checked in ${moodLogDaysInPeriod} of ${period} days — more logs improve early detection.`,
        priority: 1,
        category: 'mood',
      });
    }
    if (journalLogDaysInPeriod < 2) {
      recommendations.push({
        id: 'journal',
        title: 'Write in your journal',
        description: 'Journaling alongside mood logs gives a clearer stress picture.',
        priority: 2,
        category: 'journal',
      });
    }
    if (avgSleepHours != null && avgSleepHours < 7) {
      recommendations.push({
        id: 'sleep',
        title: 'Prioritize rest',
        description: `Your average sleep is ${avgSleepHours}h — rest supports emotional health in youth.`,
        priority: 3,
        category: 'sleep',
      });
    }
    if (sleepPatterns.shortSleepNights >= 2) {
      recommendations.push({
        id: 'sleep-short',
        title: 'Short sleep pattern detected',
        description: `${sleepPatterns.shortSleepNights} nights under 6h recently — consider mood check-ins daily.`,
        priority: 2,
        category: 'sleep',
      });
    }
    if (riskLevel !== 'low') {
      recommendations.push({
        id: 'resources',
        title: 'Explore wellness resources',
        description: 'Browse articles and exercises based on your recent patterns.',
        priority: 4,
        category: 'resources',
      });
    }
  }

  if (hasSufficientData && riskLevel === 'high') {
    void useNotificationStore.getState().scheduleTherapistRecommendationIfNeeded();
  }

  return {
    indicators: {
      moodFrequencyPerWeek,
      avgMoodDistressScore,
      journalFrequencyPerWeek,
      journalDaysInPeriod: journalLogDaysInPeriod,
      avgSleepHours,
      sleepEntriesCount,
      shortSleepNights: sleepPatterns.shortSleepNights,
      lateBedtimeNights: sleepPatterns.lateBedtimeNights,
      irregularSleepSchedule: sleepPatterns.irregularSchedule,
      daysWithData,
    },
    riskLevel,
    riskScore: hasSufficientData ? riskScore : 0,
    recommendations,
    hasSufficientData,
    analysisPeriodDays: period,
  };
}
