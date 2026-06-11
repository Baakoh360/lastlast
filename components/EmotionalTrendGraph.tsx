import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/store/theme-store';

interface TrendEntry {
  date: string;
  mood: string;
}

interface EmotionalTrendGraphProps {
  entries: TrendEntry[];
}

const MOOD_SCORE: Record<string, number> = {
  happy: 5,
  excited: 5,
  calm: 4,
  tired: 3,
  anxious: 2,
  sad: 2,
  stressed: 1,
  angry: 1,
};

const BAR_HEIGHT = 80;

export function EmotionalTrendGraph({ entries }: EmotionalTrendGraphProps) {
  const { colors } = useTheme();

  const weekData = useMemo(() => {
    const days: { label: string; score: number | null }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2);
      const dayEntries = entries.filter((e) => e.date && e.date.slice(0, 10) === key);
      const score =
        dayEntries.length > 0
          ? Math.max(...dayEntries.map((e) => MOOD_SCORE[e.mood] ?? 3))
          : null;
      days.push({ label, score });
    }
    return days;
  }, [entries]);

  if (entries.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
          Log moods to see your emotional trend this week.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.bars}>
        {weekData.map((day, i) => {
          const h = day.score != null ? (day.score / 5) * BAR_HEIGHT : 4;
          return (
            <View key={i} style={styles.barCol}>
              <View
                style={[
                  styles.bar,
                  {
                    height: h,
                    backgroundColor:
                      day.score != null ? colors.primary : colors.border,
                    opacity: day.score != null ? 1 : 0.35,
                  },
                ]}
              />
              <Text style={[styles.label, { color: colors.text.muted }]}>{day.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingVertical: 8,
  },
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: BAR_HEIGHT + 24,
    paddingHorizontal: 4,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bar: {
    width: 22,
    borderRadius: 6,
    minHeight: 4,
    marginBottom: 6,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
  },
  empty: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
