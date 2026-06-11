import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronRight, Clock } from 'lucide-react-native';
import type { JournalEntry } from '@/types';
import { useTheme } from '@/store/theme-store';

const P = {
  forest: '#1A4A34',
  forestMid: '#2D6B52',
  forestLite: '#3E8B6A',
  gold: '#C08B3A',
  goldLight: '#E8BA6A',
  terra: '#B85C38',
  paper: '#FFFEF9',
  charcoal: '#1A2218',
  mid: '#5B7265',
};

const MOOD_META: Record<
  string,
  { emoji: string; label: string; colors: [string, string] }
> = {
  happy: { emoji: '😊', label: 'Happy', colors: ['#E8C547', '#2A7A50'] },
  calm: { emoji: '😌', label: 'Calm', colors: ['#6BB8A8', '#2D6B52'] },
  excited: { emoji: '🤩', label: 'Excited', colors: ['#F0A84A', '#D4724E'] },
  tired: { emoji: '😴', label: 'Tired', colors: ['#9B8EC4', '#5A6B8A'] },
  anxious: { emoji: '😰', label: 'Anxious', colors: ['#E8BA6A', '#B85C38'] },
  sad: { emoji: '😢', label: 'Sad', colors: ['#6B9FD4', '#3D5A7A'] },
  stressed: { emoji: '😫', label: 'Stressed', colors: ['#D4724E', '#8B3A28'] },
  angry: { emoji: '😠', label: 'Angry', colors: ['#E85C5C', '#9B2A2A'] },
};

function getEntryDate(entry: JournalEntry): Date | null {
  const raw =
    entry.timestamp ?? entry.createdAt ?? (entry as { date?: string }).date ?? '';
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

function countWords(text: string): number {
  const t = text.trim();
  if (!t) return 0;
  return t.split(/\s+/).filter(Boolean).length;
}

interface JournalEntryCardProps {
  entry: JournalEntry;
}

export function JournalEntryCard({ entry }: JournalEntryCardProps) {
  const router = useRouter();
  const { isDarkMode } = useTheme();

  const date = getEntryDate(entry);
  const moodMeta = entry.mood ? MOOD_META[entry.mood] : null;
  const words = useMemo(() => countWords(entry.content ?? ''), [entry.content]);
  const readMins = words > 0 ? Math.max(1, Math.ceil(words / 180)) : 0;

  const dayNum = date ? date.getDate() : '—';
  const monthShort = date
    ? date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
    : '';
  const timeLabel = date
    ? date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    : '';

  const cardBg = isDarkMode ? '#1A2B23' : P.paper;
  const borderColor = isDarkMode ? 'rgba(62,139,106,0.18)' : 'rgba(26,74,52,0.09)';
  const txtPrim = isDarkMode ? '#EEF2EF' : P.charcoal;
  const txtSec = isDarkMode ? '#7A9A8E' : P.mid;
  const txtMuted = isDarkMode ? '#5A7A6E' : '#9AADA4';
  const accentColors: [string, string] = moodMeta?.colors ?? [P.forest, P.forestLite];

  const preview =
    entry.content?.trim().replace(/\s+/g, ' ').slice(0, 140) +
    (entry.content && entry.content.length > 140 ? '…' : '');

  return (
    <TouchableOpacity
      onPress={() => router.push(`/journal/${entry.id}` as never)}
      activeOpacity={0.9}
      style={[
        styles.wrap,
        {
          shadowColor: isDarkMode ? '#000' : P.forest,
        },
      ]}
    >
      <LinearGradient
        colors={
          isDarkMode
            ? [accentColors[0] + '88', accentColors[1] + '44', 'transparent']
            : [P.goldLight, accentColors[1], P.forest]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.frame}
      >
        <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}>
          <LinearGradient
            colors={accentColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.sideAccent}
          />

          <View style={styles.inner}>
            <View style={styles.topRow}>
              <View style={[styles.dateStamp, { borderColor: borderColor }]}>
                <Text style={[styles.dateDay, { color: txtPrim }]}>{dayNum}</Text>
                <Text style={[styles.dateMonth, { color: txtMuted }]}>{monthShort}</Text>
              </View>

              <View style={styles.titleCol}>
                <Text style={[styles.title, { color: txtPrim }]} numberOfLines={1}>
                  {entry.title || 'Untitled entry'}
                </Text>
                <View style={styles.metaRow}>
                  <Clock size={11} color={txtMuted} strokeWidth={2} />
                  <Text style={[styles.metaText, { color: txtMuted }]}>
                    {timeLabel}
                    {words > 0 ? ` · ${words} words` : ''}
                  </Text>
                </View>
              </View>

              {moodMeta ? (
                <LinearGradient
                  colors={moodMeta.colors}
                  style={styles.moodOrb}
                >
                  <Text style={styles.moodEmoji}>{moodMeta.emoji}</Text>
                </LinearGradient>
              ) : (
                <View style={[styles.moodOrbPlain, { backgroundColor: isDarkMode ? '#1F3328' : '#F0EDE6' }]}>
                  <Text style={styles.moodEmoji}>📝</Text>
                </View>
              )}
            </View>

            <Text style={[styles.preview, { color: txtSec }]} numberOfLines={3}>
              {preview || 'No content yet.'}
            </Text>

            <View style={styles.footer}>
              {moodMeta ? (
                <View
                  style={[
                    styles.moodPill,
                    {
                      backgroundColor: isDarkMode ? accentColors[0] + '22' : accentColors[0] + '14',
                      borderColor: isDarkMode ? accentColors[1] + '40' : accentColors[0] + '28',
                    },
                  ]}
                >
                  <Text style={[styles.moodPillText, { color: isDarkMode ? P.forestLite : P.forest }]}>
                    {moodMeta.label}
                  </Text>
                </View>
              ) : (
                <View style={[styles.moodPill, { backgroundColor: isDarkMode ? '#1F3328' : '#F0EDE6', borderColor }]}>
                  <Text style={[styles.moodPillText, { color: txtMuted }]}>Reflection</Text>
                </View>
              )}

              <View style={styles.footerRight}>
                {readMins > 0 ? (
                  <Text style={[styles.readTime, { color: txtMuted }]}>~{readMins} min read</Text>
                ) : null}
                <View style={[styles.arrowBtn, { backgroundColor: isDarkMode ? P.forest + '28' : P.forest + '10' }]}>
                  <ChevronRight size={16} color={P.forestLite} strokeWidth={2.5} />
                </View>
              </View>
            </View>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

export function getEntryGroupLabel(date: Date): string {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const entryDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((today.getTime() - entryDay.getTime()) / 86400000);

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return 'This week';
  if (diffDays < 30) return 'This month';
  return 'Earlier';
}

export function groupJournalEntries(entries: JournalEntry[]): { label: string; items: JournalEntry[] }[] {
  const sorted = [...entries].sort((a, b) => {
    const da = getEntryDate(a)?.getTime() ?? 0;
    const db = getEntryDate(b)?.getTime() ?? 0;
    return db - da;
  });

  const map = new Map<string, JournalEntry[]>();
  const order: string[] = [];

  for (const entry of sorted) {
    const d = getEntryDate(entry);
    const label = d ? getEntryGroupLabel(d) : 'Undated';
    if (!map.has(label)) {
      map.set(label, []);
      order.push(label);
    }
    map.get(label)!.push(entry);
  }

  const preferred = ['Today', 'Yesterday', 'This week', 'This month', 'Earlier', 'Undated'];
  order.sort((a, b) => {
    const ia = preferred.indexOf(a);
    const ib = preferred.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  return order.map((label) => ({ label, items: map.get(label)! }));
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 14,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.1,
        shadowRadius: 14,
      },
      android: { elevation: 4 },
    }),
  },
  frame: {
    borderRadius: 22,
    padding: 1.5,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  sideAccent: {
    width: 4,
  },
  inner: {
    flex: 1,
    padding: 16,
    paddingLeft: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  dateStamp: {
    width: 48,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: 'rgba(26,74,52,0.04)',
  },
  dateDay: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
    lineHeight: 26,
  },
  dateMonth: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginTop: 1,
  },
  titleCol: {
    flex: 1,
    minWidth: 0,
    paddingTop: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.25,
    fontFamily: 'serif',
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
  },
  moodOrb: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodOrbPlain: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodEmoji: {
    fontSize: 22,
  },
  preview: {
    fontSize: 14,
    lineHeight: 22,
    fontStyle: 'italic',
    marginBottom: 14,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  moodPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 100,
    borderWidth: 1,
  },
  moodPillText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  readTime: {
    fontSize: 11,
    fontWeight: '600',
  },
  arrowBtn: {
    width: 32,
    height: 32,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
