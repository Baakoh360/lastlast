import React, { useEffect, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, Platform, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Sparkles, Flame, CheckCircle2 } from 'lucide-react-native';
import { MoodSelector } from '@/components/MoodSelector';
import { useMoodStore } from '@/store/mood-store';
import type { MoodType } from '@/types';

const P = {
  forest: '#1E4D3A',
  forestMid: '#2D6B52',
  forestLite: '#3E8A6A',
  terra: '#B85C38',
  gold: '#C08B3A',
  cream: '#FAF7F2',
  white: '#FFFFFF',
  charcoal: '#1A2621',
  mid: '#6B8279',
  success: '#2A7A50',
};

const MOOD_LABELS: Record<MoodType, string> = {
  happy: 'Happy',
  calm: 'Calm',
  excited: 'Excited',
  tired: 'Tired',
  anxious: 'Anxious',
  sad: 'Sad',
  stressed: 'Stressed',
  angry: 'Angry',
};

const MOOD_EMOJI: Record<MoodType, string> = {
  happy: '😊',
  calm: '😌',
  excited: '🤩',
  tired: '😴',
  anxious: '😰',
  sad: '😢',
  stressed: '😫',
  angry: '😠',
};

function entryDayKey(e: { date?: string; timestamp?: string }): string {
  const raw = e.date ?? e.timestamp;
  return raw ? String(raw).slice(0, 10) : '';
}

function getTodayMood(entries: { date?: string; timestamp?: string; mood: MoodType }[]): MoodType | null {
  const today = new Date().toISOString().slice(0, 10);
  const hit = entries.find((e) => entryDayKey(e) === today);
  return hit?.mood ?? null;
}

function getStreakDays(entries: { date?: string; timestamp?: string }[]): number {
  if (entries.length === 0) return 0;
  const days = new Set(entries.map(entryDayKey).filter(Boolean));
  let streak = 0;
  const d = new Date();
  for (let i = 0; i < 365; i++) {
    const key = d.toISOString().slice(0, 10);
    if (!days.has(key)) break;
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

interface TodaysMoodCardProps {
  isDarkMode: boolean;
  cardBg: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
}

export function TodaysMoodCard({
  isDarkMode,
  cardBg,
  borderColor,
  textPrimary,
  textSecondary,
}: TodaysMoodCardProps) {
  const entries = useMoodStore((s) => s.entries);
  const todayMood = useMemo(
    () => getTodayMood(entries as { date: string; mood: MoodType }[]),
    [entries]
  );
  const streak = useMemo(() => getStreakDays(entries), [entries]);
  const logged = todayMood != null;
  const displayStreak = logged ? Math.max(streak, 1) : streak;
  const streakLit = logged;

  const flameScale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!streakLit) {
      flameScale.setValue(1);
      return;
    }
    const pulse = Animated.sequence([
      Animated.spring(flameScale, { toValue: 1.15, useNativeDriver: true, speed: 40, bounciness: 8 }),
      Animated.spring(flameScale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 6 }),
    ]);
    pulse.start();
  }, [streakLit, todayMood, flameScale]);

  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: cardBg,
          borderColor,
          shadowColor: isDarkMode ? '#000' : P.forest,
        },
      ]}
    >
      <LinearGradient
        colors={
          isDarkMode
            ? [P.forest + '55', P.forestMid + '33', 'transparent']
            : [P.forest, P.forestMid, P.forestLite]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.accentBar}
      />

      <View style={styles.blob} />
      <View style={[styles.blob2, { backgroundColor: isDarkMode ? P.gold + '12' : 'rgba(192,139,58,0.12)' }]} />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <LinearGradient
            colors={[P.gold, P.terra]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconRing}
          >
            <View style={[styles.iconInner, { backgroundColor: isDarkMode ? '#1A2B23' : P.white }]}>
              <Sparkles size={16} color={P.forest} strokeWidth={2.2} />
            </View>
          </LinearGradient>
          <View style={styles.headerText}>
            <Text style={[styles.title, { color: textPrimary }]} numberOfLines={1}>
              Today&apos;s mood
            </Text>
            <Text style={[styles.dateLine, { color: textSecondary }]} numberOfLines={1}>
              {dateLabel}
            </Text>
          </View>
        </View>

        {streakLit || displayStreak > 0 ? (
          <LinearGradient
            colors={
              streakLit
                ? [P.goldLight, P.gold, P.terra]
                : [isDarkMode ? P.gold + '18' : '#FFF8EB', isDarkMode ? P.gold + '18' : '#FFF8EB']
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.streakPill,
              styles.streakPillOuter,
              {
                borderColor: streakLit ? P.gold : isDarkMode ? P.gold + '40' : P.gold + '55',
                opacity: streakLit ? 1 : 0.85,
              },
            ]}
          >
            <View
              style={[
                styles.streakPillInner,
                {
                  backgroundColor: streakLit
                    ? isDarkMode
                      ? 'rgba(26,43,35,0.55)'
                      : 'rgba(255,255,255,0.92)'
                    : isDarkMode
                      ? P.gold + '18'
                      : '#FFF8EB',
                },
              ]}
            >
              <Animated.View style={{ transform: [{ scale: flameScale }] }}>
                <Flame
                  size={13}
                  color={streakLit ? P.terra : P.gold}
                  fill={streakLit ? P.terra : 'transparent'}
                  strokeWidth={2.5}
                />
              </Animated.View>
              <Text style={[styles.streakText, streakLit && styles.streakTextLit]}>
                {displayStreak}d streak
              </Text>
            </View>
          </LinearGradient>
        ) : (
          <View
            style={[
              styles.logPill,
              {
                backgroundColor: isDarkMode ? P.forest + '22' : P.forest + '12',
                borderColor: isDarkMode ? P.forestLite + '40' : P.forest + '25',
              },
            ]}
          >
            <Text style={styles.logPillText}>Log daily</Text>
          </View>
        )}
      </View>

      <Text style={[styles.prompt, { color: textSecondary }]}>
        {logged
          ? 'Tap the same mood again to clear, or pick another to change it.'
          : 'Tap a mood to log how you feel right now.'}
      </Text>

      <View
        style={[
          styles.moodPanel,
          {
            backgroundColor: isDarkMode ? 'rgba(30,77,58,0.12)' : 'rgba(30,77,58,0.04)',
            borderColor: isDarkMode ? 'rgba(62,138,106,0.15)' : 'rgba(30,77,58,0.08)',
          },
        ]}
      >
        <MoodSelector variant="grid" />
      </View>

      {logged && todayMood ? (
        <LinearGradient
          colors={
            isDarkMode
              ? [P.success + '22', P.forest + '15']
              : [P.success + '14', P.forest + '08']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.loggedBanner, { borderColor: isDarkMode ? P.success + '35' : P.success + '30' }]}
        >
          <CheckCircle2 size={16} color={P.success} strokeWidth={2.5} />
          <Text style={[styles.loggedText, { color: textPrimary }]}>
            Logged{' '}
            <Text style={styles.loggedMood}>
              {MOOD_EMOJI[todayMood]} {MOOD_LABELS[todayMood]}
            </Text>{' '}
            today
          </Text>
        </LinearGradient>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 0,
    marginBottom: 14,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 20,
      },
      android: { elevation: 6 },
    }),
  },
  accentBar: {
    height: 4,
    marginHorizontal: -16,
    marginBottom: 16,
  },
  blob: {
    position: 'absolute',
    top: -20,
    right: -30,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(30,77,58,0.06)',
  },
  blob2: {
    position: 'absolute',
    bottom: 40,
    left: -25,
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 2,
    zIndex: 1,
    gap: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  iconRing: {
    width: 44,
    height: 44,
    borderRadius: 15,
    padding: 2,
  },
  iconInner: {
    flex: 1,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.35,
    fontFamily: 'serif',
    marginBottom: 2,
  },
  dateLine: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  streakPillOuter: {
    padding: 1.5,
    borderRadius: 100,
    borderWidth: 1,
  },
  streakPill: {
    borderRadius: 100,
    overflow: 'hidden',
  },
  streakPillInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 100,
  },
  streakText: {
    fontSize: 11,
    fontWeight: '800',
    color: P.gold,
    letterSpacing: 0.2,
  },
  streakTextLit: {
    color: P.terra,
  },
  logPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 100,
    borderWidth: 1,
  },
  logPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: P.forest,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  prompt: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
    paddingHorizontal: 2,
    zIndex: 1,
  },
  moodPanel: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    zIndex: 1,
  },
  loggedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  loggedText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  loggedMood: {
    fontWeight: '800',
    color: P.forest,
  },
});
