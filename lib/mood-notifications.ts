import type { MoodType } from '@/types';

export interface MoodInsightInput {
  date: string;
  mood: string;
}

const DISTRESS_MOODS: MoodType[] = ['sad', 'anxious', 'angry', 'stressed', 'tired'];

export function getMoodInsight(entries: MoodInsightInput[]): {
  showTherapistPrompt: boolean;
  showKeepItUpPrompt: boolean;
} {
  if (entries.length === 0) {
    return { showTherapistPrompt: false, showKeepItUpPrompt: false };
  }

  const recent = entries.slice(0, 7);
  const distressCount = recent.filter((e) =>
    DISTRESS_MOODS.includes(e.mood as MoodType)
  ).length;

  const positiveCount = recent.filter((e) =>
    ['happy', 'calm', 'excited'].includes(e.mood)
  ).length;

  return {
    showTherapistPrompt: distressCount >= 3,
    showKeepItUpPrompt: positiveCount >= 4 && distressCount === 0,
  };
}
