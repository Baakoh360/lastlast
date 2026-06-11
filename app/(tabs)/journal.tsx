import React, { useCallback, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { JournalEntryCard, groupJournalEntries } from '@/components/JournalEntryCard';
import { EmotionalTrendGraph } from '@/components/EmotionalTrendGraph';
import { useTheme } from '@/store/theme-store';
import { useJournalStore } from '@/store/journal-store';
import { useMoodStore } from '@/store/mood-store';
import { Plus, PenLine, Flame, BookOpen, Smile, Library, ChevronRight } from 'lucide-react-native';

// ─── Palette ──────────────────────────────────────────────────────────────────
const P = {
  forest:      '#1A4A34',
  forestMid:   '#2D6B52',
  forestLite:  '#3E8B6A',
  terra:       '#B85C38',
  gold:        '#C08B3A',
  goldLight:   '#E8BA6A',
  cream:       '#FAF7F0',
  sand2:       '#E0D5BE',
  warmWhite:   '#FFFEFB',
  charcoal:    '#1A2218',
  mid:         '#5B7265',
  muted:       '#8FA89E',
  white:       '#FFFFFF',
  darkBg:      '#111B15',
  darkCard:    '#182317',
  darkCard2:   '#1E2D22',
  forestA08:   '#1A4A3414',
  forestA10:   '#1A4A341A',
  forestA12:   '#1A4A341F',
  forestA18:   '#1A4A342E',
  forestA25:   '#1A4A3440',
  terraA10:    '#B85C381A',
};

// ─── FadeSlide ────────────────────────────────────────────────────────────────
function FadeSlide({
  children,
  delay = 0,
  fromY = 18,
}: {
  children: React.ReactNode;
  delay?: number;
  fromY?: number;
}) {
  const fade  = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(fromY)).current;

  useEffect(() => {
    const t = setTimeout(() =>
      Animated.parallel([
        Animated.timing(fade,  { toValue: 1, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(slide, { toValue: 0, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]).start(),
      delay
    );
    return () => clearTimeout(t);
  }, []);

  return (
    <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }] }}>
      {children}
    </Animated.View>
  );
}

// ─── StreakPill ───────────────────────────────────────────────────────────────
function StreakPill({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <View style={S.streakPill}>
      <View style={S.streakIcon}>{icon}</View>
      <Text style={S.streakVal}>{value}</Text>
      <Text style={S.streakLbl}>{label}</Text>
    </View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function JournalScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isDarkMode } = useTheme();

  const entries      = useJournalStore((state) => state.entries);
  const getMoodEntries = useMoodStore((state) => state.getEntries);
  const moodEntries  = useMemo(() => getMoodEntries(), [getMoodEntries]);

  // Journal streak: consecutive days with entries ending today
  const journalStreak = useMemo(() => {
    const dateStr = (d: Date) => d.toISOString().slice(0, 10);
    const entryDates = new Set(entries.map((e) => dateStr(new Date((e as any).timestamp ?? (e as any).createdAt ?? ''))));
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      if (entryDates.has(dateStr(d))) streak++;
      else break;
    }
    return streak;
  }, [entries]);

  // Avg mood: 1–5 scale from mood entries (great=5, awful=1)
  const avgMoodDisplay = useMemo(() => {
    const map: Record<string, number> = { great: 5, good: 4, okay: 3, bad: 2, awful: 1 };
    const scores = moodEntries.map((e: any) => map[e.mood] ?? 3);
    if (scores.length === 0) return '—';
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    return avg.toFixed(1);
  }, [moodEntries]);

  const handleNewEntry = useCallback(() => {
    router.push('/journal/new');
  }, [router]);

  const groupedEntries = useMemo(() => groupJournalEntries(entries), [entries]);

  // Theme tokens
  const bg      = isDarkMode ? P.darkBg    : P.cream;
  const cardBg  = isDarkMode ? P.darkCard  : P.warmWhite;
  const txtPrim = isDarkMode ? '#EEF2EF'   : P.charcoal;
  const txtSec  = isDarkMode ? '#7A9A8E'   : P.mid;
  const border  = isDarkMode ? 'rgba(62,139,106,0.15)' : 'rgba(26,74,52,0.08)';

  return (
    <SafeAreaView style={[S.root, { backgroundColor: bg }]} edges={[]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >

        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <FadeSlide delay={0}>
          <LinearGradient
            colors={isDarkMode ? [P.darkCard2, '#0E1A12'] : [P.forest, '#0E2A1C']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[S.hero, { paddingTop: insets.top + 48 }]}
          >
            <View style={S.blob1} />
            <View style={S.blob2} />
            <View style={S.blob3} />

            {/* Eyebrow */}
            <View style={S.eyebrowRow}>
              <View style={S.eyebrowPill}>
                <Text style={S.eyebrowPillText}>Reflections</Text>
              </View>
            </View>

            {/* Title */}
            <Text style={S.heroTitle}>
              My{'\n'}
              <Text style={{ color: P.goldLight, fontStyle: 'italic' }}>Journal</Text>
            </Text>
            <Text style={S.heroSub}>
              Capture your thoughts and track your emotional journey over time.
            </Text>

            {/* Streak pills */}
            <View style={S.streakRow}>
              <StreakPill
                icon={<Flame size={15} color={P.goldLight} strokeWidth={2} />}
                value={String(journalStreak)}
                label="Day streak"
              />
              <StreakPill
                icon={<BookOpen size={15} color={P.goldLight} strokeWidth={2} />}
                value={String(entries.length)}
                label="Entries"
              />
              <StreakPill
                icon={<Smile size={15} color={P.goldLight} strokeWidth={2} />}
                value={avgMoodDisplay}
                label="Avg mood"
              />
            </View>
          </LinearGradient>
        </FadeSlide>

        {/* ── New Entry CTA — floats off hero ─────────────────────────── */}
        <FadeSlide delay={70}>
          <View style={S.newEntryWrap}>
            <TouchableOpacity
              onPress={handleNewEntry}
              activeOpacity={0.88}
              style={S.newEntryCard}
            >
              <LinearGradient
                colors={[P.forest, P.forestLite]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={S.newEntryGrad}
              >
                <View style={S.newEntryIconWrap}>
                  <PenLine size={22} color={P.white} strokeWidth={2} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={S.newEntryLabel}>New Entry</Text>
                  <Text style={S.newEntrySub}>Write in your journal today</Text>
                </View>
                <View style={S.newEntryArrow}>
                  <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 18 }}>→</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </FadeSlide>

        {/* ── Emotional Trend Graph ─────────────────────────────────────── */}
        <FadeSlide delay={130}>
          <View style={S.graphSection}>
            <View style={S.sectionHead}>
              <Text style={[S.sectionTitle, { color: txtPrim }]}>Emotional Trend</Text>
              <View style={[S.sectionBadge, { backgroundColor: P.forestA10 }]}>
                <Text style={[S.sectionBadgeText, { color: P.forestMid }]}>This week</Text>
              </View>
            </View>
            <View style={[S.graphCard, { backgroundColor: cardBg, borderColor: border }]}>
              <EmotionalTrendGraph
                entries={moodEntries.map((e) => {
                  const any = e as { date?: string; timestamp?: string; mood: string };
                  return { date: any.date ?? any.timestamp ?? '', mood: any.mood };
                })}
              />
            </View>
          </View>
        </FadeSlide>

        {/* ── Recent entries ────────────────────────────────────────────── */}
        <View style={S.entriesSection}>
          {entries.length > 0 ? (
            <FadeSlide delay={180}>
              <LinearGradient
                colors={
                  isDarkMode
                    ? [P.darkCard2, P.darkCard]
                    : [P.warmWhite, P.cream]
                }
                style={[S.entriesPanel, { borderColor: border }]}
              >
                <View style={S.entriesPanelHead}>
                  <View style={S.entriesPanelLeft}>
                    <LinearGradient
                      colors={[P.gold, P.terra]}
                      style={S.entriesIconRing}
                    >
                      <View style={[S.entriesIconInner, { backgroundColor: isDarkMode ? P.darkCard : P.warmWhite }]}>
                        <Library size={18} color={P.forest} strokeWidth={2} />
                      </View>
                    </LinearGradient>
                    <View>
                      <Text style={[S.entriesPanelTitle, { color: txtPrim }]}>Recent entries</Text>
                      <Text style={[S.entriesPanelSub, { color: txtSec }]}>
                        {entries.length} {entries.length === 1 ? 'story' : 'stories'} in your journal
                      </Text>
                    </View>
                  </View>
                  <View style={[S.entriesCountBadge, { backgroundColor: P.forestA12, borderColor: P.forestA18 }]}>
                    <Text style={[S.entriesCountText, { color: P.forest }]}>{entries.length}</Text>
                  </View>
                </View>

                <View style={[S.entriesDivider, { backgroundColor: border }]} />

                {groupedEntries.map((group, gi) => (
                  <View key={group.label} style={gi > 0 ? S.entryGroupSpaced : undefined}>
                    <View style={S.entryGroupHead}>
                      <View style={[S.entryGroupDot, { backgroundColor: P.terra }]} />
                      <Text style={[S.entryGroupLabel, { color: txtSec }]}>{group.label}</Text>
                      <View style={[S.entryGroupLine, { backgroundColor: border }]} />
                    </View>
                    {group.items.map((entry) => (
                      <JournalEntryCard key={entry.id} entry={entry} />
                    ))}
                  </View>
                ))}

                <TouchableOpacity
                  onPress={handleNewEntry}
                  activeOpacity={0.88}
                  style={[S.viewAllRow, { borderColor: border }]}
                >
                  <PenLine size={16} color={P.forestLite} strokeWidth={2} />
                  <Text style={[S.viewAllText, { color: P.forest }]}>Write another entry</Text>
                  <ChevronRight size={16} color={P.forestLite} strokeWidth={2.5} />
                </TouchableOpacity>
              </LinearGradient>
            </FadeSlide>
          ) : (
            <FadeSlide delay={180}>
              <LinearGradient
                colors={isDarkMode ? ['#1E2D22', '#182317'] : [P.warmWhite, P.sand2 + '66']}
                style={[S.empty, { borderColor: border }]}
              >
                <View style={S.emptyBlob} />
                <LinearGradient colors={[P.gold, P.terra]} style={S.emptyIconRing}>
                  <View style={[S.emptyIconInner, { backgroundColor: isDarkMode ? P.darkCard : P.warmWhite }]}>
                    <Text style={{ fontSize: 32 }}>📖</Text>
                  </View>
                </LinearGradient>
                <Text style={[S.emptyTitle, { color: txtPrim }]}>Your journal awaits</Text>
                <Text style={[S.emptySub, { color: txtSec }]}>
                  Every entry is a step toward understanding yourself. Start with a single line — it counts.
                </Text>
                <TouchableOpacity onPress={handleNewEntry} activeOpacity={0.88} style={S.emptyCtaWrap}>
                  <LinearGradient
                    colors={[P.forest, P.forestLite]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={S.emptyCta}
                  >
                    <PenLine size={18} color={P.white} strokeWidth={2} />
                    <Text style={S.emptyCtaText}>Create your first entry</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </LinearGradient>
            </FadeSlide>
          )}
        </View>

      </ScrollView>

      {/* ── FAB ──────────────────────────────────────────────────────────── */}
      {entries.length > 0 && (
        <TouchableOpacity style={S.fab} onPress={handleNewEntry} activeOpacity={0.88}>
          <LinearGradient
            colors={[P.forest, P.forestLite]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={S.fabGrad}
          >
            <Plus size={24} color={P.white} strokeWidth={2.5} />
          </LinearGradient>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  root: { flex: 1 },

  // Hero
  hero: {
    paddingTop: 48, paddingBottom: 36, paddingHorizontal: 24,
    position: 'relative', overflow: 'hidden',
  },
  blob1: {
    position: 'absolute', top: -50, right: -50,
    width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(62,139,106,0.2)',
  },
  blob2: {
    position: 'absolute', bottom: -40, left: -20,
    width: 130, height: 130, borderRadius: 65,
    backgroundColor: 'rgba(184,92,56,0.15)',
  },
  blob3: {
    position: 'absolute', top: 30, left: '38%',
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: 'rgba(192,139,58,0.18)',
  },

  eyebrowRow:      { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  eyebrowPill:     {
    backgroundColor: 'rgba(192,139,58,0.22)',
    borderWidth: 1, borderColor: 'rgba(232,186,106,0.38)',
    borderRadius: 100, paddingVertical: 5, paddingHorizontal: 14,
  },
  eyebrowPillText: {
    fontSize: 10, fontWeight: '700', letterSpacing: 1.3,
    textTransform: 'uppercase', color: '#E8BA6A',
  },

  heroTitle: {
    fontSize: 42, fontWeight: '900', letterSpacing: -0.8,
    lineHeight: 48, color: '#F0EDE8', marginBottom: 12,
  },
  heroSub: {
    fontSize: 13, color: 'rgba(200,220,210,0.7)',
    lineHeight: 20, maxWidth: 270, marginBottom: 30,
  },

  // Streak pills
  streakRow: { flexDirection: 'row', gap: 8 },
  streakPill: {
    flex: 1, alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.13)',
    borderRadius: 18, paddingVertical: 14, paddingHorizontal: 8,
  },
  streakIcon:  { marginBottom: 5 },
  streakVal:   {
    fontSize: 20, fontWeight: '800', color: '#F0EDE8',
    letterSpacing: -0.4, marginBottom: 2,
  },
  streakLbl:   {
    fontSize: 9, fontWeight: '700', letterSpacing: 0.8,
    textTransform: 'uppercase', color: 'rgba(200,220,210,0.55)',
  },

  // New entry CTA
  newEntryWrap: {
    marginHorizontal: 14, marginTop: -20,
    shadowColor: '#1A4A34',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2, shadowRadius: 28, elevation: 12,
  },
  newEntryCard:     { borderRadius: 22, overflow: 'hidden' },
  newEntryGrad:     { padding: 22, flexDirection: 'row', alignItems: 'center', gap: 18 },
  newEntryIconWrap: {
    width: 52, height: 52, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  newEntryLabel:    { fontSize: 18, fontWeight: '800', color: '#F0EDE8', fontStyle: 'italic' },
  newEntrySub:      { fontSize: 12, color: 'rgba(255,255,255,0.62)', marginTop: 3 },
  newEntryArrow:    {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center', justifyContent: 'center',
  },

  // Graph section
  graphSection: { paddingHorizontal: 14, marginTop: 22 },
  sectionHead:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '800', letterSpacing: -0.2 },
  sectionBadge: { borderRadius: 9, paddingHorizontal: 10, paddingVertical: 4 },
  sectionBadgeText: { fontSize: 11, fontWeight: '700' },
  graphCard: {
    borderRadius: 22, borderWidth: 1, padding: 18,
    shadowColor: 'rgba(26,74,52,0.06)',
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 16, elevation: 3,
  },

  // Entries
  entriesSection: { paddingHorizontal: 14, marginTop: 22 },
  entriesPanel: {
    borderRadius: 26,
    borderWidth: 1,
    padding: 18,
    overflow: 'hidden',
    shadowColor: 'rgba(26,74,52,0.08)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 4,
  },
  entriesPanelHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  entriesPanelLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  entriesIconRing: {
    width: 44,
    height: 44,
    borderRadius: 15,
    padding: 2,
  },
  entriesIconInner: {
    flex: 1,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  entriesPanelTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
    fontFamily: 'serif',
    marginBottom: 2,
  },
  entriesPanelSub: {
    fontSize: 12,
    fontWeight: '600',
  },
  entriesCountBadge: {
    minWidth: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  entriesCountText: {
    fontSize: 15,
    fontWeight: '800',
  },
  entriesDivider: {
    height: StyleSheet.hairlineWidth,
    marginBottom: 18,
  },
  entryGroupSpaced: { marginTop: 8 },
  entryGroupHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  entryGroupDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  entryGroupLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  entryGroupLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  viewAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '800',
  },

  // Empty state
  empty: {
    borderRadius: 26,
    borderWidth: 1,
    padding: 36,
    alignItems: 'center',
    marginTop: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  emptyBlob: {
    position: 'absolute',
    top: -30,
    right: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(30,77,58,0.08)',
  },
  emptyIconRing: {
    width: 72,
    height: 72,
    borderRadius: 24,
    padding: 2.5,
    marginBottom: 18,
  },
  emptyIconInner: {
    flex: 1,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.35,
    fontFamily: 'serif',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
    paddingHorizontal: 12,
    maxWidth: 300,
  },
  emptyCtaWrap: {
    borderRadius: 16,
    overflow: 'hidden',
    width: '100%',
    maxWidth: 280,
  },
  emptyCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 15,
    borderRadius: 16,
  },
  emptyCtaText: {
    color: P.white,
    fontSize: 15,
    fontWeight: '800',
  },

  // FAB
  fab: {
    position: 'absolute', right: 20, bottom: 100,
    width: 58, height: 58, borderRadius: 29,
    shadowColor: '#1A4A34',
    shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 16, elevation: 10,
  },
  fabGrad: {
    width: 58, height: 58, borderRadius: 29,
    alignItems: 'center', justifyContent: 'center',
  },
});