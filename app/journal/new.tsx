import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
  Easing,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ChevronLeft,
  PenLine,
  Lock,
  Feather,
  X,
  Check,
} from 'lucide-react-native';
import { useTheme } from '@/store/theme-store';
import { useJournalStore } from '@/store/journal-store';
import type { MoodType } from '@/types';

const P = {
  forest: '#1A4A34',
  forestMid: '#2D6B52',
  forestLite: '#3E8B6A',
  terra: '#B85C38',
  gold: '#C08B3A',
  goldLight: '#E8BA6A',
  cream: '#FAF7F0',
  sand: '#EDE5D5',
  paper: '#FFFEF9',
  paperLine: 'rgba(26,74,52,0.07)',
  white: '#FFFFFF',
  charcoal: '#1A2218',
  mid: '#5B7265',
};

const MOODS: {
  mood: MoodType;
  emoji: string;
  label: string;
  colors: [string, string];
}[] = [
  { mood: 'happy', emoji: '😊', label: 'Happy', colors: ['#E8C547', '#2A7A50'] },
  { mood: 'calm', emoji: '😌', label: 'Calm', colors: ['#6BB8A8', '#2D6B52'] },
  { mood: 'excited', emoji: '🤩', label: 'Excited', colors: ['#F0A84A', '#D4724E'] },
  { mood: 'tired', emoji: '😴', label: 'Tired', colors: ['#9B8EC4', '#5A6B8A'] },
  { mood: 'anxious', emoji: '😰', label: 'Anxious', colors: ['#E8BA6A', '#B85C38'] },
  { mood: 'sad', emoji: '😢', label: 'Sad', colors: ['#6B9FD4', '#3D5A7A'] },
  { mood: 'stressed', emoji: '😫', label: 'Stressed', colors: ['#D4724E', '#8B3A28'] },
  { mood: 'angry', emoji: '😠', label: 'Angry', colors: ['#E85C5C', '#9B2A2A'] },
];

const PROMPTS = [
  'What stood out today?',
  "I'm grateful for…",
  'Something I learned…',
  'How I want to feel tomorrow…',
];

const LINE_H = 28;
const LINE_COUNT = 14;

function NotebookLines({ color }: { color: string }) {
  return (
    <View style={styles.linesWrap} pointerEvents="none">
      {Array.from({ length: LINE_COUNT }).map((_, i) => (
        <View
          key={i}
          style={[styles.line, { top: 18 + i * LINE_H, backgroundColor: color }]}
        />
      ))}
      <View style={[styles.marginLine, { backgroundColor: color }]} />
    </View>
  );
}

function FadeIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const y = useRef(new Animated.Value(22)).current;

  useEffect(() => {
    const t = setTimeout(
      () =>
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 520,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(y, {
            toValue: 0,
            duration: 520,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]).start(),
      delay
    );
    return () => clearTimeout(t);
  }, [delay, opacity, y]);

  return <Animated.View style={{ opacity, transform: [{ translateY: y }] }}>{children}</Animated.View>;
}

export default function NewJournalEntryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDarkMode } = useTheme();
  const addEntry = useJournalStore((s) => s.addEntry);
  const isLoading = useJournalStore((s) => s.isLoading);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<MoodType | undefined>();
  const [bodyFocused, setBodyFocused] = useState(false);

  const bg = isDarkMode ? '#111B15' : P.cream;
  const paperBg = isDarkMode ? '#1A2B23' : P.paper;
  const lineColor = isDarkMode ? 'rgba(62,139,106,0.12)' : P.paperLine;
  const txtPrim = isDarkMode ? '#EEF2EF' : P.charcoal;
  const txtSec = isDarkMode ? '#7A9A8E' : P.mid;
  const txtMuted = isDarkMode ? '#5A7A6E' : '#9AADA4';

  const now = useMemo(() => new Date(), []);
  const dayNum = now.getDate();
  const monthYear = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const weekday = now.toLocaleDateString('en-US', { weekday: 'long' });
  const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  const wordCount = useMemo(() => {
    const t = content.trim();
    if (!t) return 0;
    return t.split(/\s+/).filter(Boolean).length;
  }, [content]);

  const readMins = wordCount > 0 ? Math.max(1, Math.ceil(wordCount / 180)) : 0;
  const progress = Math.min(1, wordCount / 40);
  const canSave = content.trim().length > 0 && !isLoading;

  const selectedMood = MOODS.find((m) => m.mood === mood);

  const handleSave = async () => {
    if (!content.trim()) {
      Alert.alert('Write something', 'Add a few words before saving.');
      return;
    }
    const entryTitle = title.trim() || `Entry — ${now.toLocaleDateString()}`;
    await addEntry(entryTitle, content.trim(), undefined, mood);
    router.back();
  };

  const applyPrompt = (prompt: string) => {
    setContent((prev) => {
      const next = prompt.endsWith('…') ? prompt : `${prompt} `;
      if (!prev.trim()) return next;
      return `${prev.trimEnd()}\n\n${next}`;
    });
  };

  return (
    <View style={[styles.root, { backgroundColor: bg }]}>
      <StatusBar style="light" />

      {/* Hero */}
      <LinearGradient
        colors={isDarkMode ? ['#1E2D22', '#0E1A12'] : [P.forest, P.forestMid, '#0E2A1C']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, { paddingTop: insets.top + 6 }]}
      >
        <View style={styles.blobA} />
        <View style={styles.blobB} />
        <View style={styles.blobC} />

        <View style={styles.heroNav}>
          <TouchableOpacity onPress={() => router.back()} style={styles.heroBack} activeOpacity={0.85}>
            <ChevronLeft size={24} color={P.white} strokeWidth={2.5} />
          </TouchableOpacity>
          <View style={styles.heroNavRight}>
            <Lock size={12} color={P.goldLight} strokeWidth={2.5} />
            <Text style={styles.heroNavLabel}>Encrypted on device</Text>
          </View>
        </View>

        <View style={styles.heroBody}>
          <View style={styles.dateBlock}>
            <Text style={styles.dateDay}>{dayNum}</Text>
            <View style={styles.dateMeta}>
              <Text style={styles.dateMonth}>{monthYear}</Text>
              <Text style={styles.dateWeek}>{weekday}</Text>
              <Text style={styles.dateTime}>{timeStr}</Text>
            </View>
          </View>

          <Text style={styles.heroTitle}>
            New{'\n'}
            <Text style={styles.heroTitleAccent}>entry</Text>
          </Text>
        </View>
      </LinearGradient>

      <View style={[styles.heroCurve, { backgroundColor: bg }]} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 108 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <FadeIn delay={60}>
            {/* Composer frame */}
            <LinearGradient
              colors={
                isDarkMode
                  ? [P.gold + '55', P.forestLite + '44', P.forest + '33']
                  : [P.goldLight, P.forestLite, P.forest]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.composerFrame}
            >
              <View style={[styles.composer, { backgroundColor: paperBg }]}>
                {/* Mood strip */}
                <View style={styles.moodSection}>
                  <View style={styles.moodSectionHead}>
                    <Feather size={15} color={P.forestLite} strokeWidth={2} />
                    <Text style={[styles.moodSectionTitle, { color: txtPrim }]}>
                      Set the tone
                    </Text>
                    <Text style={[styles.moodOptional, { color: txtMuted }]}>optional</Text>
                  </View>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.moodScroll}
                  >
                    {MOODS.map((item) => {
                      const active = mood === item.mood;
                      return (
                        <TouchableOpacity
                          key={item.mood}
                          onPress={() => setMood((p) => (p === item.mood ? undefined : item.mood))}
                          activeOpacity={0.88}
                          style={styles.moodChipWrap}
                        >
                          {active ? (
                            <LinearGradient
                              colors={item.colors}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 1 }}
                              style={styles.moodChipActive}
                            >
                              <Text style={styles.moodChipEmoji}>{item.emoji}</Text>
                              <Text style={styles.moodChipLabelActive}>{item.label}</Text>
                            </LinearGradient>
                          ) : (
                            <View
                              style={[
                                styles.moodChip,
                                {
                                  backgroundColor: isDarkMode ? '#1F3328' : P.sand,
                                  borderColor: isDarkMode ? 'rgba(62,139,106,0.2)' : 'rgba(26,74,52,0.1)',
                                },
                              ]}
                            >
                              <Text style={styles.moodChipEmoji}>{item.emoji}</Text>
                              <Text style={[styles.moodChipLabel, { color: txtSec }]}>
                                {item.label}
                              </Text>
                            </View>
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  {selectedMood ? (
                    <View style={styles.selectedMoodRow}>
                      <LinearGradient
                        colors={selectedMood.colors}
                        style={styles.selectedMoodDot}
                      />
                      <Text style={[styles.selectedMoodText, { color: txtSec }]}>
                        Feeling {selectedMood.label.toLowerCase()}
                      </Text>
                      <TouchableOpacity
                        onPress={() => setMood(undefined)}
                        hitSlop={8}
                        style={styles.clearMood}
                      >
                        <X size={14} color={txtMuted} strokeWidth={2.5} />
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>

                <View style={[styles.divider, { backgroundColor: lineColor }]} />

                {/* Title */}
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Title your moment…"
                  placeholderTextColor={txtMuted}
                  style={[styles.titleInput, { color: txtPrim }]}
                  maxLength={80}
                />

                <View style={[styles.divider, { backgroundColor: lineColor }]} />

                {/* Notebook body */}
                <View
                  style={[
                    styles.paperBody,
                    bodyFocused && {
                      borderColor: isDarkMode ? P.forestLite + '50' : P.forest + '25',
                    },
                  ]}
                >
                  <NotebookLines color={lineColor} />
                  <TextInput
                    value={content}
                    onChangeText={setContent}
                    onFocus={() => setBodyFocused(true)}
                    onBlur={() => setBodyFocused(false)}
                    placeholder="Begin writing — this page is yours alone."
                    placeholderTextColor={txtMuted}
                    multiline
                    textAlignVertical="top"
                    style={[styles.bodyInput, { color: txtPrim, lineHeight: LINE_H }]}
                  />
                </View>

                {/* Progress */}
                <View style={styles.progressRow}>
                  <View style={[styles.progressTrack, { backgroundColor: lineColor }]}>
                    <LinearGradient
                      colors={[P.forest, P.forestLite]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={[styles.progressFill, { width: `${progress * 100}%` }]}
                    />
                  </View>
                  <Text style={[styles.progressMeta, { color: txtMuted }]}>
                    {wordCount} {wordCount === 1 ? 'word' : 'words'}
                    {wordCount > 0 ? ` · ~${readMins} min read` : ' · start your first line'}
                  </Text>
                </View>

                {/* Prompts */}
                <Text style={[styles.promptsLabel, { color: txtMuted }]}>Need a nudge?</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.promptsScroll}
                >
                  {PROMPTS.map((p) => (
                    <TouchableOpacity
                      key={p}
                      onPress={() => applyPrompt(p)}
                      activeOpacity={0.85}
                      style={[
                        styles.promptChip,
                        {
                          backgroundColor: isDarkMode ? P.forest + '22' : P.forest + '0D',
                          borderColor: isDarkMode ? P.forestLite + '35' : P.forest + '18',
                        },
                      ]}
                    >
                      <Text style={[styles.promptChipText, { color: isDarkMode ? P.forestLite : P.forest }]}>
                        {p}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </LinearGradient>
          </FadeIn>
        </ScrollView>

        {/* Save dock */}
        <LinearGradient
          colors={
            isDarkMode
              ? ['transparent', '#111B15EE', '#111B15']
              : ['transparent', '#FAF7F0EE', P.cream]
          }
          style={[styles.saveDock, { paddingBottom: Math.max(insets.bottom, 12) }]}
        >
          <TouchableOpacity
            onPress={handleSave}
            disabled={!canSave}
            activeOpacity={0.92}
            style={styles.saveOuter}
          >
            {canSave ? (
              <LinearGradient
                colors={[P.forest, P.forestLite]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.saveBtn}
              >
                {isLoading ? (
                  <ActivityIndicator color={P.white} />
                ) : (
                  <>
                    <View style={styles.saveIconWrap}>
                      <Check size={20} color={P.forest} strokeWidth={3} />
                    </View>
                    <View>
                      <Text style={styles.saveTitle}>Save to journal</Text>
                      <Text style={styles.saveSub}>
                        {wordCount > 0 ? `${wordCount} words ready` : 'Add your thoughts'}
                      </Text>
                    </View>
                  </>
                )}
              </LinearGradient>
            ) : (
              <View style={[styles.saveBtn, styles.saveBtnOff, { backgroundColor: isDarkMode ? '#1F3328' : P.sand }]}>
                <PenLine size={20} color={txtMuted} strokeWidth={2} />
                <View>
                  <Text style={[styles.saveTitleOff, { color: txtSec }]}>Start writing</Text>
                  <Text style={[styles.saveSubOff, { color: txtMuted }]}>
                    Your entry saves when you add text
                  </Text>
                </View>
              </View>
            )}
          </TouchableOpacity>
        </LinearGradient>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },

  hero: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    overflow: 'hidden',
  },
  blobA: {
    position: 'absolute',
    top: -40,
    right: -20,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  blobB: {
    position: 'absolute',
    bottom: 10,
    left: -50,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(232,186,106,0.12)',
  },
  blobC: {
    position: 'absolute',
    top: 60,
    right: 40,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(184,92,56,0.15)',
  },
  heroNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  heroBack: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroNavRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 100,
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(232,186,106,0.28)',
  },
  heroNavLabel: {
    color: P.goldLight,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  heroBody: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  dateBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  dateDay: {
    fontSize: 36,
    fontWeight: '800',
    color: P.white,
    letterSpacing: -1,
    lineHeight: 38,
  },
  dateMeta: { gap: 1 },
  dateMonth: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    letterSpacing: 0.2,
  },
  dateWeek: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.65)',
  },
  dateTime: {
    fontSize: 10,
    fontWeight: '600',
    color: P.goldLight,
    marginTop: 2,
  },
  heroTitle: {
    fontSize: 34,
    fontWeight: '800',
    color: P.white,
    letterSpacing: -0.8,
    lineHeight: 38,
    textAlign: 'right',
    fontFamily: 'serif',
  },
  heroTitleAccent: {
    color: P.goldLight,
    fontStyle: 'italic',
  },
  heroCurve: {
    height: 20,
    marginTop: -20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  scroll: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },

  composerFrame: {
    borderRadius: 26,
    padding: 2,
    ...Platform.select({
      ios: {
        shadowColor: P.forest,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
      },
      android: { elevation: 8 },
    }),
  },
  composer: {
    borderRadius: 24,
    padding: 18,
    overflow: 'hidden',
  },

  moodSection: { marginBottom: 4 },
  moodSectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  moodSectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    fontFamily: 'serif',
    flex: 1,
  },
  moodOptional: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  moodScroll: {
    gap: 10,
    paddingRight: 8,
    paddingBottom: 4,
  },
  moodChipWrap: {},
  moodChip: {
    width: 68,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  moodChipActive: {
    width: 68,
    paddingVertical: 10,
    borderRadius: 18,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: { elevation: 5 },
    }),
  },
  moodChipEmoji: { fontSize: 26, lineHeight: 32 },
  moodChipLabel: { fontSize: 10, fontWeight: '700', marginTop: 2 },
  moodChipLabelActive: {
    fontSize: 10,
    fontWeight: '800',
    marginTop: 2,
    color: 'rgba(255,255,255,0.95)',
  },
  selectedMoodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(26,74,52,0.1)',
  },
  selectedMoodDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  selectedMoodText: { fontSize: 12, fontWeight: '600', flex: 1 },
  clearMood: { padding: 4 },

  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 14,
  },

  titleInput: {
    fontSize: 22,
    fontWeight: '800',
    fontFamily: 'serif',
    letterSpacing: -0.3,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },

  paperBody: {
    minHeight: LINE_H * LINE_COUNT + 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'transparent',
    overflow: 'hidden',
    position: 'relative',
  },
  linesWrap: {
    ...StyleSheet.absoluteFillObject,
  },
  line: {
    position: 'absolute',
    left: 16,
    right: 12,
    height: StyleSheet.hairlineWidth,
  },
  marginLine: {
    position: 'absolute',
    left: 52,
    top: 0,
    bottom: 0,
    width: 1.5,
    opacity: 0.5,
  },
  bodyInput: {
    minHeight: LINE_H * LINE_COUNT,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 12,
    fontSize: 17,
    fontWeight: '400',
  },

  progressRow: { marginTop: 14, gap: 8 },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    minWidth: 4,
  },
  progressMeta: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'right',
  },

  promptsLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginTop: 16,
    marginBottom: 10,
  },
  promptsScroll: { gap: 8, paddingRight: 4 },
  promptChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 100,
    borderWidth: 1,
  },
  promptChipText: {
    fontSize: 12,
    fontWeight: '700',
  },

  saveDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 28,
  },
  saveOuter: {
    borderRadius: 20,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: P.forest,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.28,
        shadowRadius: 14,
      },
      android: { elevation: 10 },
    }),
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 20,
  },
  saveBtnOff: {
    borderWidth: 1,
    borderColor: 'rgba(26,74,52,0.08)',
  },
  saveIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: P.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveTitle: {
    color: P.white,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  saveSub: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  saveTitleOff: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  saveSubOff: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
});
