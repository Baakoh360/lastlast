import React, { useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft, Lock, Trash2 } from 'lucide-react-native';
import { useTheme } from '@/store/theme-store';
import { useJournalStore } from '@/store/journal-store';
import type { JournalEntry } from '@/types';

const P = {
  forest: '#1A4A34',
  forestMid: '#2D6B52',
  forestLite: '#3E8B6A',
  terra: '#B85C38',
  gold: '#C08B3A',
  goldLight: '#E8BA6A',
  cream: '#FAF7F0',
  paper: '#FFFEF9',
  paperLine: 'rgba(26,74,52,0.08)',
  charcoal: '#1A2218',
  mid: '#5B7265',
  danger: '#B33A3A',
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

function EntryParagraphs({
  content,
  textColor,
  mutedColor,
  accentColor,
}: {
  content: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
}) {
  const trimmed = content.trim();
  if (!trimmed) {
    return (
      <Text style={[styles.emptyBody, { color: mutedColor }]}>
        This entry has no written content.
      </Text>
    );
  }

  const paragraphs = trimmed.split(/\n\n+/).filter((p) => p.trim());

  return (
    <>
      <Text style={styles.openQuote}>"</Text>
      {paragraphs.map((para, i) => {
        const text = para.trim();
        if (i === 0 && text.length > 0) {
          const first = text[0];
          const rest = text.slice(1);
          return (
            <Text key={i} style={[styles.paragraph, { color: textColor }]}>
              <Text style={[styles.dropCap, { color: accentColor }]}>{first}</Text>
              {rest}
            </Text>
          );
        }
        return (
          <Text key={i} style={[styles.paragraph, { color: textColor }]}>
            {text}
          </Text>
        );
      })}
      <View style={styles.endMark}>
        <View style={[styles.endLine, { backgroundColor: mutedColor }]} />
        <Text style={[styles.endText, { color: mutedColor }]}>End of entry</Text>
        <View style={[styles.endLine, { backgroundColor: mutedColor }]} />
      </View>
    </>
  );
}

export default function JournalEntryDetailScreen() {
  const params = useLocalSearchParams<{ id: string | string[] }>();
  const entryId = Array.isArray(params.id) ? params.id[0] : params.id ?? '';
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDarkMode } = useTheme();
  const entry = useJournalStore((s) => s.getEntryById(entryId));
  const deleteEntry = useJournalStore((s) => s.deleteEntry);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const bg = isDarkMode ? '#111B15' : P.cream;
  const paperBg = isDarkMode ? '#1A2B23' : P.paper;
  const txtPrim = isDarkMode ? '#EEF2EF' : P.charcoal;
  const txtSec = isDarkMode ? '#7A9A8E' : P.mid;
  const txtMuted = isDarkMode ? '#5A7A6E' : '#9AADA4';
  const borderColor = isDarkMode ? 'rgba(62,139,106,0.2)' : 'rgba(26,74,52,0.1)';

  const moodMeta = entry?.mood ? MOOD_META[entry.mood] : null;
  const accent: [string, string] = moodMeta?.colors ?? [P.forest, P.forestLite];

  const date = entry ? getEntryDate(entry) : null;
  const words = useMemo(() => (entry ? countWords(entry.content ?? '') : 0), [entry]);
  const readMins = words > 0 ? Math.max(1, Math.ceil(words / 180)) : 0;

  const paragraphs = useMemo(() => {
    if (!entry?.content?.trim()) return 0;
    return entry.content.trim().split(/\n\n+/).filter(Boolean).length;
  }, [entry?.content]);

  const handleDelete = () => {
    if (!entry) return;
    Alert.alert('Delete entry', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteEntry(entry.id);
          router.back();
        },
      },
    ]);
  };

  if (!entry) {
    return (
      <View style={[styles.root, { backgroundColor: bg, paddingTop: insets.top + 40 }]}>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        <TouchableOpacity onPress={() => router.back()} style={styles.backOnly}>
          <ChevronLeft size={24} color={txtPrim} strokeWidth={2.5} />
        </TouchableOpacity>
        <View style={styles.notFound}>
          <Text style={{ fontSize: 56, marginBottom: 16 }}>📭</Text>
          <Text style={[styles.notFoundTitle, { color: txtPrim }]}>Entry not found</Text>
          <Text style={[styles.notFoundSub, { color: txtSec }]}>
            Go back and choose another entry from your journal.
          </Text>
        </View>
      </View>
    );
  }

  const dayNum = date ? date.getDate() : '—';
  const monthLabel = date
    ? date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '';
  const whenLabel = date
    ? date.toLocaleDateString('en-US', {
        weekday: 'long',
        hour: 'numeric',
        minute: '2-digit',
      })
    : '';

  return (
    <View style={[styles.root, { backgroundColor: bg }]}>
      <StatusBar style="light" />

      <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
        >
          {/* ── Header (scrolls with content) ── */}
          <LinearGradient
            colors={isDarkMode ? [accent[0] + 'CC', '#0E1A12'] : [accent[0], P.forestMid, '#0E2A1C']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.hero, { paddingTop: insets.top + 8 }]}
          >
            <View style={styles.heroBlob} />

            <View style={styles.heroBar}>
              <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.85}>
                <ChevronLeft size={24} color={P.cream} strokeWidth={2.5} />
              </TouchableOpacity>
              <View style={styles.privateTag}>
                <Lock size={11} color={P.goldLight} strokeWidth={2.5} />
                <Text style={styles.privateText}>Your journal</Text>
              </View>
            </View>

            <Text style={styles.eyebrow}>Journal entry</Text>

            <Text style={styles.heroTitle}>{entry.title || 'Untitled entry'}</Text>

            <View style={styles.heroMetaRow}>
              <View style={styles.dateChip}>
                <Text style={styles.dateChipDay}>{dayNum}</Text>
                <View>
                  <Text style={styles.dateChipMonth}>{monthLabel}</Text>
                  <Text style={styles.dateChipWhen}>{whenLabel}</Text>
                </View>
              </View>

              {moodMeta ? (
                <LinearGradient colors={moodMeta.colors} style={styles.moodBadge}>
                  <Text style={styles.moodEmoji}>{moodMeta.emoji}</Text>
                  <Text style={styles.moodLabel}>{moodMeta.label}</Text>
                </LinearGradient>
              ) : null}
            </View>

            <View style={styles.metaPills}>
              <Text style={styles.metaPillText}>
                {words} {words === 1 ? 'word' : 'words'}
              </Text>
              {readMins > 0 ? <Text style={styles.metaPillDot}>·</Text> : null}
              {readMins > 0 ? (
                <Text style={styles.metaPillText}>~{readMins} min read</Text>
              ) : null}
              {paragraphs > 1 ? <Text style={styles.metaPillDot}>·</Text> : null}
              {paragraphs > 1 ? (
                <Text style={styles.metaPillText}>
                  {paragraphs} {paragraphs === 1 ? 'section' : 'sections'}
                </Text>
              ) : null}
            </View>
          </LinearGradient>

          {/* ── Reading card (overlaps hero) ── */}
          <View style={styles.cardOverlap}>
            <LinearGradient
              colors={
                isDarkMode
                  ? [accent[0] + '66', accent[1] + '33']
                  : [P.goldLight, P.forestLite]
              }
              style={styles.cardFrame}
            >
              <View style={[styles.readCard, { backgroundColor: paperBg, borderColor }]}>
                <View style={[styles.cardTopRule, { backgroundColor: borderColor }]} />

                <EntryParagraphs
                  content={entry.content ?? ''}
                  textColor={txtPrim}
                  mutedColor={txtMuted}
                  accentColor={isDarkMode ? P.forestLite : P.forest}
                />
              </View>
            </LinearGradient>

            <TouchableOpacity
              onPress={handleDelete}
              activeOpacity={0.85}
              style={[
                styles.deleteBtn,
                {
                  backgroundColor: isDarkMode ? P.danger + '16' : '#FFF5F5',
                  borderColor: isDarkMode ? P.danger + '35' : P.danger + '25',
                },
              ]}
            >
              <Trash2 size={17} color={P.danger} strokeWidth={2} />
              <Text style={styles.deleteLabel}>Delete entry</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },

  hero: {
    paddingHorizontal: 20,
    paddingBottom: 48,
    overflow: 'hidden',
  },
  heroBlob: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  heroBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  privateTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 100,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(232,186,106,0.3)',
  },
  privateText: {
    color: P.goldLight,
    fontSize: 11,
    fontWeight: '700',
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.55)',
    marginBottom: 8,
  },
  heroTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: P.cream,
    letterSpacing: -0.5,
    lineHeight: 36,
    fontFamily: 'serif',
    marginBottom: 18,
  },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  dateChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: 16,
    padding: 12,
  },
  dateChipDay: {
    fontSize: 32,
    fontWeight: '800',
    color: P.cream,
    letterSpacing: -1,
    minWidth: 36,
    textAlign: 'center',
  },
  dateChipMonth: {
    fontSize: 13,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.92)',
  },
  dateChipWhen: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.65)',
    marginTop: 2,
  },
  moodBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
    minWidth: 72,
    gap: 4,
  },
  moodEmoji: { fontSize: 28 },
  moodLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.95)',
  },
  metaPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  metaPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  metaPillDot: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
  },

  cardOverlap: {
    marginTop: -32,
    paddingHorizontal: 16,
  },
  cardFrame: {
    borderRadius: 28,
    padding: 2,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.15,
        shadowRadius: 24,
      },
      android: { elevation: 10 },
    }),
  },
  readCard: {
    borderRadius: 26,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 8,
    paddingBottom: 28,
  },
  cardTopRule: {
    height: 3,
    width: 48,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
    opacity: 0.5,
  },
  openQuote: {
    fontSize: 56,
    lineHeight: 48,
    color: P.forestLite,
    opacity: 0.35,
    fontFamily: 'serif',
    marginBottom: -8,
    marginLeft: -4,
  },
  dropCap: {
    fontSize: 42,
    lineHeight: 44,
    fontWeight: '800',
    fontFamily: 'serif',
  },
  paragraph: {
    fontSize: 18,
    lineHeight: 30,
    marginBottom: 18,
    fontWeight: '400',
  },
  emptyBody: {
    fontSize: 16,
    lineHeight: 26,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 32,
  },
  endMark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
    paddingTop: 8,
  },
  endLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    opacity: 0.5,
  },
  endText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },

  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  deleteLabel: {
    color: P.danger,
    fontSize: 14,
    fontWeight: '700',
  },

  backOnly: {
    marginLeft: 16,
    marginBottom: 8,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '800',
    fontFamily: 'serif',
    marginBottom: 8,
  },
  notFoundSub: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },
});
