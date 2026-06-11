import React, { useCallback, useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Animated,
  Easing,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/store/theme-store';
import { useSleepStore } from '@/store/sleep-store';
import { useAuthStore } from '@/store/auth-store';
import { getWellnessData } from '@/lib/wellness';
import {
  computeSleepHours,
  formatTime12,
  isValidTime,
  getWakeDateISO,
  getEntryForDate,
} from '@/lib/sleep-utils';
import { SleepTimePicker } from '@/components/SleepTimePicker';
import type { SleepQuality } from '@/types';
import type { WellnessData } from '@/types';
import {
  Activity, Moon, BookOpen, Smile,
  ChevronLeft, ChevronRight, AlertCircle, TrendingUp, Trash2, Pencil, X,
} from 'lucide-react-native';

// ─── Palette ──────────────────────────────────────────────────────────────────
const P = {
  forest:     '#1A4A34',
  forestMid:  '#2D6B52',
  forestLite: '#3E8B6A',
  terra:      '#B85C38',
  gold:       '#C08B3A',
  goldLight:  '#E8BA6A',
  success:    '#2A7A50',
  danger:     '#B33A3A',
  cream:      '#FAF7F0',
  sand2:      '#E0D5BE',
  warmWhite:  '#FFFEFB',
  charcoal:   '#1A2218',
  mid:        '#5B7265',
  muted:      '#8FA89E',
  white:      '#FFFFFF',
  darkBg:     '#111B15',
  darkCard:   '#182317',
  darkCard2:  '#1E2D22',
  forestA06:  '#1A4A340F',
  forestA10:  '#1A4A341A',
  forestA12:  '#1A4A341F',
  forestA18:  '#1A4A342E',
  forestA25:  '#1A4A3440',
  terraA10:   '#B85C381A',
  terraA15:   '#B85C3826',
  goldA12:    '#C08B3A1F',
  successA12: '#2A7A501F',
  dangerA10:  '#B33A3A1A',
};

// ─── FadeSlide ────────────────────────────────────────────────────────────────
function FadeSlide({ children, delay = 0, fromY = 18 }: {
  children: React.ReactNode; delay?: number; fromY?: number;
}) {
  const fade  = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(fromY)).current;
  useEffect(() => {
    const t = setTimeout(() =>
      Animated.parallel([
        Animated.timing(fade,  { toValue: 1, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(slide, { toValue: 0, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]).start(), delay);
    return () => clearTimeout(t);
  }, []);
  return (
    <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }] }}>
      {children}
    </Animated.View>
  );
}

// ─── StatPill ────────────────────────────────────────────────────────────────
function StatPill({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <View style={S.statPill}>
      <View style={S.statPillIcon}>{icon}</View>
      <Text style={S.statPillValue}>{value}</Text>
      <Text style={S.statPillLabel}>{label}</Text>
    </View>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function WellnessScreen() {
  const router   = useRouter();
  const { isDarkMode } = useTheme();
  const userId   = useAuthStore((s) => s.user?.id);
  const {
    entries: sleepEntries,
    addEntryFromTimes,
    updateEntry,
    deleteEntry,
    getRecentEntries,
  } = useSleepStore();
  const recentSleep = getRecentEntries(7);

  const [wellness,    setWellness]    = useState<WellnessData | null>(null);
  const [loading,     setLoading]     = useState(true);
  const [refreshing,  setRefreshing]  = useState(false);

  const wakeDateISO = getWakeDateISO();
  const todaySleep  = getEntryForDate(sleepEntries, wakeDateISO);

  // ── Edit state ──────────────────────────────────────────────────────────────
  // When editingEntry is set, we're editing an existing record instead of
  // creating today's entry.
  const [editingEntry, setEditingEntry] = useState<typeof sleepEntries[0] | null>(null);

  const [bedtime,      setBedtime]      = useState<string | null>(todaySleep?.bedtime ?? null);
  const [wakeTime,     setWakeTime]     = useState<string | null>(todaySleep?.wakeTime ?? null);
  const [sleepQuality, setSleepQuality] = useState<SleepQuality | undefined>();
  const [sleepNote,    setSleepNote]    = useState('');
  const [addingSleep,  setAddingSleep]  = useState(false);

  const sleepHoursPreview =
    bedtime && wakeTime && isValidTime(bedtime) && isValidTime(wakeTime)
      ? computeSleepHours(bedtime, wakeTime)
      : null;

  // Animate gauge width
  const gaugeAnim = useRef(new Animated.Value(0)).current;

  const fetchWellness = useCallback(() => {
    if (!userId) { setWellness(null); setLoading(false); return; }
    const data = getWellnessData();
    setWellness(data);
    setLoading(false);
    setRefreshing(false);
    Animated.timing(gaugeAnim, {
      toValue: data.riskScore / 100,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [userId]);

  useEffect(() => { fetchWellness(); }, [fetchWellness]);

  // Sync form when today's entry changes (but only when not mid-edit)
  useEffect(() => {
    if (editingEntry) return;
    if (todaySleep?.bedtime)  setBedtime(todaySleep.bedtime);
    if (todaySleep?.wakeTime) setWakeTime(todaySleep.wakeTime);
    if (todaySleep?.quality)  setSleepQuality(todaySleep.quality);
  }, [todaySleep?.id, todaySleep?.bedtime, todaySleep?.wakeTime, todaySleep?.quality, editingEntry]);

  const onRefresh = useCallback(() => { setRefreshing(true); fetchWellness(); }, [fetchWellness]);

  // ── Start editing a past entry ──────────────────────────────────────────────
  const handleEditEntry = useCallback((entry: typeof sleepEntries[0]) => {
    setEditingEntry(entry);
    setBedtime(entry.bedtime ?? null);
    setWakeTime(entry.wakeTime ?? null);
    setSleepQuality(entry.quality);
    setSleepNote(entry.note ?? '');
  }, []);

  // ── Cancel editing ──────────────────────────────────────────────────────────
  const handleCancelEdit = useCallback(() => {
    setEditingEntry(null);
    // restore today's values
    setBedtime(todaySleep?.bedtime ?? null);
    setWakeTime(todaySleep?.wakeTime ?? null);
    setSleepQuality(todaySleep?.quality);
    setSleepNote('');
  }, [todaySleep]);

  // ── Save (add or update) ────────────────────────────────────────────────────
  const handleLogSleep = useCallback(async () => {
    if (
      sleepHoursPreview == null ||
      sleepHoursPreview <= 0   ||
      sleepHoursPreview > 18   ||
      !bedtime || !wakeTime
    ) return;

    setAddingSleep(true);
    try {
      if (editingEntry) {
        // Update existing entry — store recomputes hours from bedtime/wakeTime
        await updateEntry(editingEntry.id, {
          bedtime,
          wakeTime,
          quality: sleepQuality,
          note: sleepNote || undefined,
        });
        setEditingEntry(null);
      } else {
        // Add / overwrite today
        await addEntryFromTimes(wakeDateISO, bedtime, wakeTime, sleepQuality, sleepNote || undefined);
      }
      setSleepNote('');
      fetchWellness();
    } finally {
      setAddingSleep(false);
    }
  }, [
    bedtime, wakeTime, sleepQuality, sleepNote, sleepHoursPreview,
    editingEntry, updateEntry, addEntryFromTimes, fetchWellness,
  ]);

  // ── Delete entry ────────────────────────────────────────────────────────────
  const handleDeleteEntry = useCallback((entry: typeof sleepEntries[0]) => {
    Alert.alert(
      'Delete entry',
      `Remove the sleep log for ${entry.date}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteEntry(entry.id);
            // If we were editing this entry, cancel edit mode
            if (editingEntry?.id === entry.id) handleCancelEdit();
            fetchWellness();
          },
        },
      ],
    );
  }, [deleteEntry, editingEntry, handleCancelEdit, fetchWellness]);

  const riskColor = wellness
    ? wellness.riskLevel === 'high'   ? P.danger
      : wellness.riskLevel === 'medium' ? P.gold
      : P.success
    : P.muted;

  const riskLabel = wellness?.riskLevel === 'high'
    ? 'Higher support suggested'
    : wellness?.riskLevel === 'medium'
    ? 'Moderate — worth monitoring'
    : 'Stable — looking good';

  // Theme tokens
  const bg      = isDarkMode ? P.darkBg    : P.cream;
  const cardBg  = isDarkMode ? P.darkCard  : P.warmWhite;
  const card2Bg = isDarkMode ? P.darkCard2 : P.warmWhite;
  const txtPrim = isDarkMode ? '#EEF2EF'   : P.charcoal;
  const txtSec  = isDarkMode ? '#7A9A8E'   : P.mid;
  const txtMut  = isDarkMode ? '#4A6B5E'   : P.muted;
  const border  = isDarkMode ? 'rgba(62,139,106,0.15)' : 'rgba(26,74,52,0.08)';
  const inputBg = isDarkMode ? P.darkBg    : P.cream;

  const insets = useSafeAreaInsets();
  const gaugeWidth = gaugeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  // Label for the save button
  const saveBtnLabel = editingEntry
    ? `Update ${editingEntry.date}`
    : todaySleep
    ? "Update today's sleep"
    : 'Save sleep';

  return (
    <SafeAreaView style={[S.root, { backgroundColor: bg }]} edges={[]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={P.forest} />
        }
      >

        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <FadeSlide delay={0}>
          <LinearGradient
            colors={isDarkMode ? [P.darkCard2, '#0E1A12'] : [P.forest, P.forestMid, P.forestLite]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[S.hero, { paddingTop: insets.top + 12 }]}
          >
            <View style={S.blob1} />
            <View style={S.blob2} />
            <View style={S.blob3} />

            <TouchableOpacity
              onPress={() => router.back()}
              style={S.backBtn}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <ChevronLeft size={24} color="#F0EDE8" strokeWidth={2.5} />
            </TouchableOpacity>

            <View style={S.eyebrowRow}>
              <View style={S.eyebrowPill}>
                <Text style={S.eyebrowPillText}>Insights</Text>
              </View>
            </View>

            <Text style={S.heroTitle}>
              Your{'\n'}
              <Text style={{ color: P.goldLight, fontStyle: 'italic' }}>Wellness</Text>
            </Text>
            <Text style={S.heroSub}>
              Early detection · Mood, sleep & journal patterns over 14 days.
            </Text>

            <View style={S.statsRow}>
              <StatPill
                icon={<Smile size={15} color={P.goldLight} strokeWidth={2} />}
                value={wellness ? `${wellness.indicators.moodFrequencyPerWeek}×/wk` : '—'}
                label="Mood logs"
              />
              <StatPill
                icon={<Moon size={15} color={P.goldLight} strokeWidth={2} />}
                value={wellness?.indicators.avgSleepHours ? `${wellness.indicators.avgSleepHours}h` : '—'}
                label="Avg sleep"
              />
              <StatPill
                icon={<BookOpen size={15} color={P.goldLight} strokeWidth={2} />}
                value={wellness ? `${wellness.indicators.journalFrequencyPerWeek}×/wk` : '—'}
                label="Journaling"
              />
            </View>
          </LinearGradient>
        </FadeSlide>

        {/* ── Cards ────────────────────────────────────────────────────── */}
        <View style={S.cards}>

          {loading ? (
            <FadeSlide delay={60}>
              <View style={[S.loadRow, { backgroundColor: cardBg, borderColor: border }]}>
                <ActivityIndicator size="small" color={P.forest} />
                <Text style={[S.loadText, { color: txtSec }]}>Checking your patterns…</Text>
              </View>
            </FadeSlide>
          ) : (
            <>
              {/* Risk score */}
              {wellness && (
                <FadeSlide delay={60}>
                  <View style={[S.card, { backgroundColor: cardBg, borderColor: border }]}>
                    <View style={S.cardHead}>
                      <View style={[S.cardIcon, { backgroundColor: riskColor + '1F' }]}>
                        <Activity size={21} color={riskColor} strokeWidth={2.2} />
                      </View>
                      <Text style={[S.cardTitle, { color: txtPrim }]}>Risk Level</Text>
                    </View>

                    <View style={S.gaugeRow}>
                      <View style={[S.gaugeOuter, { backgroundColor: isDarkMode ? 'rgba(62,139,106,0.12)' : P.forestA10 }]}>
                        <Animated.View
                          style={[S.gaugeInner, { width: gaugeWidth, backgroundColor: riskColor }]}
                        />
                      </View>
                      <Text style={[S.riskScore, { color: riskColor }]}>{wellness.riskScore}</Text>
                    </View>

                    <Text style={[S.riskLabel, { color: riskColor }]}>{riskLabel}</Text>
                    <Text style={[S.riskHint, { color: txtMut }]}>
                      Based on mood frequency, sleep, and journaling over the last 14 days. Not a clinical diagnosis.
                    </Text>
                  </View>
                </FadeSlide>
              )}

              {/* Behavioral indicators */}
              {wellness && (
                <FadeSlide delay={110}>
                  <View style={[S.card, { backgroundColor: cardBg, borderColor: border }]}>
                    <View style={S.cardHead}>
                      <View style={[S.cardIcon, { backgroundColor: P.forestA12 }]}>
                        <TrendingUp size={21} color={P.forest} strokeWidth={2.2} />
                      </View>
                      <Text style={[S.cardTitle, { color: txtPrim }]}>Behavioral Indicators</Text>
                    </View>
                    <View style={S.indicatorsGrid}>
                      {[
                        { icon: <Smile size={20} color={P.forestMid} strokeWidth={2} />, value: `${wellness.indicators.moodFrequencyPerWeek}×/wk`, label: 'Mood logs', bg: P.forestA06 },
                        { icon: <Moon  size={20} color={P.gold}      strokeWidth={2} />, value: `${wellness.indicators.avgSleepHours ?? '—'} h`,  label: 'Avg sleep', bg: P.goldA12 },
                        { icon: <BookOpen size={20} color={P.forestMid} strokeWidth={2} />, value: `${wellness.indicators.journalFrequencyPerWeek}×/wk`, label: 'Journaling', bg: P.forestA06 },
                      ].map((ind, i) => (
                        <View key={i} style={[S.indicator, { backgroundColor: ind.bg }]}>
                          <View style={S.indIcon}>{ind.icon}</View>
                          <Text style={[S.indValue, { color: txtPrim }]}>{ind.value}</Text>
                          <Text style={[S.indLabel, { color: txtSec }]}>{ind.label}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </FadeSlide>
              )}

              {/* ── Sleep log card ─────────────────────────────────────── */}
              <FadeSlide delay={160}>
                <View style={[S.card, { backgroundColor: cardBg, borderColor: border }]}>
                  <View style={S.cardHead}>
                    <View style={[S.cardIcon, { backgroundColor: P.goldA12 }]}>
                      <Moon size={21} color={P.gold} strokeWidth={2.2} />
                    </View>
                    <Text style={[S.cardTitle, { color: txtPrim }]}>Log Sleep</Text>
                  </View>
                  <Text style={[S.cardSub, { color: txtSec }]}>
                    Log bedtime and wake time — used with mood & journal for early distress detection.
                  </Text>

                  {/* ── Edit-mode banner ─────────────────────────────── */}
                  {editingEntry && (
                    <View style={[S.editBanner, { backgroundColor: P.goldA12, borderColor: P.gold + '44' }]}>
                      <Pencil size={14} color={P.gold} strokeWidth={2.5} />
                      <Text style={[S.editBannerText, { color: P.gold }]}>
                        Editing entry for {editingEntry.date}
                      </Text>
                      <TouchableOpacity onPress={handleCancelEdit} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <X size={16} color={P.gold} strokeWidth={2.5} />
                      </TouchableOpacity>
                    </View>
                  )}

                  <SleepTimePicker
                    label="Bedtime"
                    value={bedtime}
                    onChange={setBedtime}
                    accentColor={P.forest}
                    isDarkMode={isDarkMode}
                    chipBg={inputBg}
                    borderColor={border}
                    textPrimary={txtPrim}
                    textSecondary={txtSec}
                    placeholder="Tap to set bedtime"
                  />
                  <View style={{ height: 8 }} />
                  <SleepTimePicker
                    label="Wake time"
                    value={wakeTime}
                    onChange={setWakeTime}
                    accentColor={P.gold}
                    isDarkMode={isDarkMode}
                    chipBg={inputBg}
                    borderColor={border}
                    textPrimary={txtPrim}
                    textSecondary={txtSec}
                    placeholder="Tap to set wake time"
                  />

                  {sleepHoursPreview != null ? (
                    <Text style={[S.sleepPreview, { color: P.forest }]}>
                      ≈ {sleepHoursPreview} hours · {formatTime12(bedtime)} → {formatTime12(wakeTime)}
                    </Text>
                  ) : null}

                  <TextInput
                    style={[S.noteInput, { backgroundColor: inputBg, borderColor: border, color: txtPrim }]}
                    placeholder="Note (optional)"
                    placeholderTextColor={txtMut}
                    value={sleepNote}
                    onChangeText={setSleepNote}
                  />

                  {/* Save / cancel row */}
                  <View style={editingEntry ? S.editBtnRow : undefined}>
                    <TouchableOpacity
                      style={[
                        S.logBtnWrap,
                        editingEntry && { flex: 1 },
                        { opacity: addingSleep || sleepHoursPreview == null ? 0.5 : 1 },
                      ]}
                      onPress={handleLogSleep}
                      disabled={addingSleep || sleepHoursPreview == null}
                      activeOpacity={0.88}
                    >
                      <LinearGradient
                        colors={editingEntry ? [P.gold, P.goldLight] : [P.forest, P.forestLite]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={S.logBtnGrad}
                      >
                        {addingSleep
                          ? <ActivityIndicator size="small" color={P.white} />
                          : <Text style={S.logBtnText}>{saveBtnLabel}</Text>
                        }
                      </LinearGradient>
                    </TouchableOpacity>

                    {editingEntry && (
                      <TouchableOpacity
                        onPress={handleCancelEdit}
                        style={[S.cancelBtn, { borderColor: border }]}
                        activeOpacity={0.8}
                      >
                        <Text style={[S.cancelBtnText, { color: txtSec }]}>Cancel</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* ── Recent entries ──────────────────────────────── */}
                  {recentSleep.length > 0 && (
                    <View style={[S.recentWrap, { borderTopColor: border }]}>
                      <Text style={[S.recentTitle, { color: txtMut }]}>Recent entries</Text>
                      {recentSleep.slice(0, 5).map((s) => {
                        const isEditing = editingEntry?.id === s.id;
                        return (
                          <View
                            key={s.id}
                            style={[
                              S.sleepEntry,
                              {
                                backgroundColor: isEditing ? P.goldA12 : P.forestA06,
                                borderWidth: isEditing ? 1 : 0,
                                borderColor: isEditing ? P.gold + '66' : 'transparent',
                              },
                            ]}
                          >
                            {/* Tap row to edit */}
                            <TouchableOpacity
                              style={S.sleepEntryMain}
                              onPress={() => handleEditEntry(s)}
                              activeOpacity={0.7}
                            >
                              <Text style={[S.sleepEntryDate, { color: txtSec }]}>{s.date}</Text>
                              <Text style={[S.sleepEntryVal, { color: txtPrim }]}>
                                {s.bedtime && s.wakeTime
                                  ? `${formatTime12(s.bedtime)} → ${formatTime12(s.wakeTime)} · ${s.hours}h`
                                  : `${s.hours} h`}
                                {s.note ? ` · ${s.note}` : ''}
                              </Text>
                            </TouchableOpacity>

                            {/* Action buttons */}
                            <View style={S.sleepEntryActions}>
                              <TouchableOpacity
                                onPress={() => handleEditEntry(s)}
                                style={[S.entryActionBtn, { backgroundColor: P.forestA10 }]}
                                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                                accessibilityLabel={`Edit entry for ${s.date}`}
                              >
                                <Pencil size={13} color={P.forestMid} strokeWidth={2.5} />
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() => handleDeleteEntry(s)}
                                style={[S.entryActionBtn, { backgroundColor: P.dangerA10 }]}
                                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                                accessibilityLabel={`Delete entry for ${s.date}`}
                              >
                                <Trash2 size={13} color={P.danger} strokeWidth={2.5} />
                              </TouchableOpacity>
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  )}
                </View>
              </FadeSlide>

              {/* Recommendations */}
              {wellness && wellness.recommendations.length > 0 && (
                <FadeSlide delay={210}>
                  <View style={[S.card, { backgroundColor: cardBg, borderColor: border }]}>
                    <View style={S.cardHead}>
                      <View style={[S.cardIcon, { backgroundColor: P.terraA15 }]}>
                        <AlertCircle size={21} color={P.terra} strokeWidth={2.2} />
                      </View>
                      <Text style={[S.cardTitle, { color: txtPrim }]}>Suggestions for You</Text>
                    </View>
                    {wellness.recommendations.map((rec) => (
                      <TouchableOpacity
                        key={rec.id}
                        style={[S.recItem, { borderColor: border }]}
                        onPress={() => rec.category === 'resources' && router.push('/(tabs)/resources')}
                        activeOpacity={0.7}
                      >
                        <Text style={[S.recTitle, { color: txtPrim }]}>{rec.title}</Text>
                        <Text style={[S.recDesc,  { color: txtSec  }]}>{rec.description}</Text>
                        {rec.category === 'resources' && (
                          <View style={[S.recLink, { backgroundColor: P.forestA10 }]}>
                            <Text style={[S.recLinkText, { color: P.forest }]}>Open resources</Text>
                            <ChevronRight size={15} color={P.forest} strokeWidth={2.5} />
                          </View>
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                </FadeSlide>
              )}

              {/* No user state */}
              {!userId && (
                <FadeSlide delay={80}>
                  <View style={[S.card, { backgroundColor: card2Bg, borderColor: border }]}>
                    <Text style={[S.cardTitle, { color: txtPrim }]}>Sign in to see insights</Text>
                    <Text style={[S.cardSub, { color: txtSec, marginTop: 8 }]}>
                      Log in to view your risk level, behavioral indicators, and personalized recommendations.
                    </Text>
                  </View>
                </FadeSlide>
              )}
            </>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  root: { flex: 1 },

  // Hero
  backBtn: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  hero: {
    paddingTop: 12, paddingBottom: 36, paddingHorizontal: 24,
    position: 'relative', overflow: 'hidden',
  },
  blob1: { position: 'absolute', top: -50, right: -50, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(62,139,106,0.2)' },
  blob2: { position: 'absolute', bottom: -40, left: -20, width: 130, height: 130, borderRadius: 65, backgroundColor: 'rgba(184,92,56,0.15)' },
  blob3: { position: 'absolute', top: 30, left: '40%', width: 65, height: 65, borderRadius: 33, backgroundColor: 'rgba(192,139,58,0.16)' },

  eyebrowRow:      { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  eyebrowPill:     { backgroundColor: 'rgba(192,139,58,0.22)', borderWidth: 1, borderColor: 'rgba(232,186,106,0.38)', borderRadius: 100, paddingVertical: 5, paddingHorizontal: 14 },
  eyebrowPillText: { fontSize: 10, fontWeight: '700', letterSpacing: 1.3, textTransform: 'uppercase', color: '#E8BA6A' },

  heroTitle: { fontSize: 40, fontWeight: '900', letterSpacing: -0.8, lineHeight: 46, color: '#F0EDE8', marginBottom: 12 },
  heroSub:   { fontSize: 13, color: 'rgba(200,220,210,0.7)', lineHeight: 20, maxWidth: 280, marginBottom: 30 },

  // Stat pills
  statsRow:      { flexDirection: 'row', gap: 8 },
  statPill:      { flex: 1, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.09)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.13)', borderRadius: 18, paddingVertical: 14, paddingHorizontal: 8 },
  statPillIcon:  { marginBottom: 5 },
  statPillValue: { fontSize: 18, fontWeight: '800', color: '#F0EDE8', letterSpacing: -0.3, marginBottom: 2 },
  statPillLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', color: 'rgba(200,220,210,0.55)' },

  // Cards
  cards: { paddingHorizontal: 14, paddingTop: 18, gap: 14 },
  card: {
    borderRadius: 22, borderWidth: 1, padding: 20,
    shadowColor: 'rgba(26,74,52,0.05)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 16, elevation: 3,
  },
  cardHead:  { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  cardIcon:  { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '800', letterSpacing: -0.2 },
  cardSub:   { fontSize: 13, lineHeight: 20, marginBottom: 14 },

  // Risk gauge
  gaugeRow:   { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 },
  gaugeOuter: { flex: 1, height: 14, borderRadius: 7, overflow: 'hidden' },
  gaugeInner: { height: '100%', borderRadius: 7 },
  riskScore:  { fontSize: 22, fontWeight: '800', minWidth: 36, textAlign: 'right' },
  riskLabel:  { fontSize: 14, fontWeight: '700', marginBottom: 7 },
  riskHint:   { fontSize: 11, lineHeight: 17 },

  // Indicators
  indicatorsGrid: { flexDirection: 'row', gap: 10 },
  indicator:      { flex: 1, borderRadius: 16, padding: 14, alignItems: 'center' },
  indIcon:        { marginBottom: 6 },
  indValue:       { fontSize: 16, fontWeight: '800', marginBottom: 3 },
  indLabel:       { fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },

  // Sleep log form
  editBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderWidth: 1, borderRadius: 12,
    paddingVertical: 10, paddingHorizontal: 14,
    marginBottom: 14,
  },
  editBannerText: { flex: 1, fontSize: 13, fontWeight: '700' },

  sleepPreview: { fontSize: 14, fontWeight: '800', marginBottom: 10, marginTop: 4 },
  noteInput:    { borderWidth: 1.5, borderRadius: 13, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, marginBottom: 14 },

  editBtnRow:  { flexDirection: 'row', gap: 10 },
  logBtnWrap:  { borderRadius: 14, overflow: 'hidden', shadowColor: P.forest, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.26, shadowRadius: 14, elevation: 5 },
  logBtnGrad:  { paddingVertical: 14, alignItems: 'center' },
  logBtnText:  { color: P.white, fontWeight: '700', fontSize: 15 },
  cancelBtn:   { justifyContent: 'center', alignItems: 'center', paddingHorizontal: 18, borderWidth: 1.5, borderRadius: 14 },
  cancelBtnText: { fontSize: 14, fontWeight: '700' },

  // Recent entries
  recentWrap:  { borderTopWidth: 1, marginTop: 18, paddingTop: 14 },
  recentTitle: { fontSize: 9, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 },

  sleepEntry:        { flexDirection: 'row', alignItems: 'center', borderRadius: 10, paddingVertical: 9, paddingHorizontal: 12, marginBottom: 6 },
  sleepEntryMain:    { flex: 1, gap: 2 },
  sleepEntryDate:    { fontSize: 12, fontWeight: '500' },
  sleepEntryVal:     { fontSize: 13, fontWeight: '700' },
  sleepEntryActions: { flexDirection: 'row', gap: 6, marginLeft: 8 },
  entryActionBtn:    { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },

  // Recs
  recItem:     { borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 10 },
  recTitle:    { fontSize: 14, fontWeight: '700', marginBottom: 5 },
  recDesc:     { fontSize: 12, lineHeight: 18 },
  recLink:     { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 },
  recLinkText: { fontSize: 12, fontWeight: '700' },

  loadRow:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 14, borderRadius: 18, borderWidth: 1 },
  loadText: { fontSize: 13 },

  forestA06: P.forestA06,
});