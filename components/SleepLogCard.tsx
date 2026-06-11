import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronRight, Sparkles, Moon } from 'lucide-react-native';
import { useSleepStore } from '@/store/sleep-store';
import { SleepTimePicker } from '@/components/SleepTimePicker';
import {
  computeSleepHours,
  formatTime12,
  isValidTime,
  analyzeSleepPatterns,
  getSleepDistressMessage,
  getWakeDateISO,
  getEntryForDate,
} from '@/lib/sleep-utils';
import type { SleepQuality } from '@/types';

/** Matches app-wide palette (Home, Mood card, Settings). */
const P = {
  forest: '#1E4D3A',
  forestMid: '#2D6B52',
  forestLite: '#3E8A6A',
  terra: '#B85C38',
  terraLite: '#D4724E',
  gold: '#C08B3A',
  goldLight: '#E8BA6A',
  cream: '#FAF7F2',
  white: '#FFFFFF',
  sand: '#EDE5D5',
  success: '#2A7A50',
  successLite: '#3E8B6A',
};

const QUALITY_OPTIONS: { q: SleepQuality; label: string; emoji: string }[] = [
  { q: 'poor', label: 'Rough', emoji: '😴' },
  { q: 'fair', label: 'Okay', emoji: '🌙' },
  { q: 'good', label: 'Good', emoji: '💤' },
  { q: 'great', label: 'Great', emoji: '✨' },
];

interface SleepLogCardProps {
  isDarkMode: boolean;
  cardBg: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
}

export function SleepLogCard({
  isDarkMode,
  cardBg,
  borderColor,
  textPrimary,
  textSecondary,
}: SleepLogCardProps) {
  const router = useRouter();
  const entries = useSleepStore((s) => s.entries);
  const addFromTimes = useSleepStore((s) => s.addEntryFromTimes);
  const isLoading = useSleepStore((s) => s.isLoading);

  const wakeDate = getWakeDateISO();
  const todayEntry = useMemo(() => getEntryForDate(entries, wakeDate), [entries, wakeDate]);

  const [bedtime, setBedtime] = useState<string | null>(null);
  const [wakeTime, setWakeTime] = useState<string | null>(null);
  const [quality, setQuality] = useState<SleepQuality | undefined>();
  const [savedFlash, setSavedFlash] = useState(false);

  const floatAnim = useRef(new Animated.Value(0)).current;
  const saveScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: 1, duration: 2800, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 2800, useNativeDriver: true }),
      ])
    ).start();
  }, [floatAnim]);

  useEffect(() => {
    if (todayEntry?.bedtime) setBedtime(todayEntry.bedtime);
    else setBedtime(null);
    if (todayEntry?.wakeTime) setWakeTime(todayEntry.wakeTime);
    else setWakeTime(null);
    if (todayEntry?.quality) setQuality(todayEntry.quality);
    else setQuality(undefined);
  }, [todayEntry?.id, todayEntry?.bedtime, todayEntry?.wakeTime, todayEntry?.quality]);

  const hours = useMemo(() => {
    if (!bedtime || !wakeTime || !isValidTime(bedtime) || !isValidTime(wakeTime)) return null;
    return computeSleepHours(bedtime, wakeTime);
  }, [bedtime, wakeTime]);

  const patterns = useMemo(
    () => (entries.length > 0 ? analyzeSleepPatterns(entries, 7) : null),
    [entries]
  );
  const insight = useMemo(
    () => (patterns ? getSleepDistressMessage(patterns) : null),
    [patterns]
  );

  const panelFill = isDarkMode ? 'rgba(30,77,58,0.12)' : 'rgba(30,77,58,0.04)';
  const chipIdleBg = isDarkMode ? '#1F3328' : P.sand;
  const chipBorder = isDarkMode ? 'rgba(62,138,106,0.22)' : 'rgba(30,77,58,0.12)';

  const handleLog = async () => {
    if (hours == null || hours <= 0 || hours > 18) return;
    if (!bedtime || !wakeTime) return;
    Animated.sequence([
      Animated.spring(saveScale, { toValue: 0.96, useNativeDriver: true, speed: 50 }),
      Animated.spring(saveScale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 8 }),
    ]).start();
    await addFromTimes(wakeDate, bedtime, wakeTime, quality);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2500);
  };

  const timesReady =
    bedtime &&
    wakeTime &&
    isValidTime(bedtime) &&
    isValidTime(wakeTime) &&
    hours != null &&
    hours > 0 &&
    hours <= 18;
  const canLog = Boolean(timesReady) && !isLoading;
  const logged = Boolean(todayEntry?.bedtime && todayEntry?.wakeTime);

  const moonFloat = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -5],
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

      {/* Header */}
      <View style={styles.head}>
        <Animated.View style={{ transform: [{ translateY: moonFloat }] }}>
          <LinearGradient colors={[P.goldLight, P.gold]} style={styles.iconRing}>
            <View style={[styles.iconInner, { backgroundColor: isDarkMode ? '#1A2B23' : P.white }]}>
              <Moon size={18} color={P.forest} strokeWidth={2.2} />
            </View>
          </LinearGradient>
        </Animated.View>
        <View style={styles.headText}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: textPrimary }]}>Sleep diary</Text>
            <View
              style={[
                styles.cuteBadge,
                { backgroundColor: isDarkMode ? P.forest + '28' : P.forest + '0D', borderColor: isDarkMode ? P.forestLite + '40' : P.forest + '18' },
              ]}
            >
              <Text style={[styles.cuteBadgeText, { color: isDarkMode ? P.goldLight : P.forest }]}>🌙 rest</Text>
            </View>
          </View>
          <Text style={[styles.sub, { color: textSecondary }]}>
            Log bed & wake times — helps spot stress patterns early
          </Text>
        </View>
      </View>

      {/* Saved ribbon */}
      {logged ? (
        <LinearGradient
          colors={
            savedFlash
              ? [P.successLite, P.success]
              : isDarkMode
                ? [P.forest + '35', P.forestMid + '22']
                : [P.forest + '12', P.forest + '06']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.savedRibbon, { borderColor: isDarkMode ? P.forestLite + '35' : P.forest + '20' }]}
        >
          <Text style={styles.savedEmoji}>{savedFlash ? '✓' : '🌿'}</Text>
          <Text
            style={[
              styles.savedText,
              { color: savedFlash ? P.white : isDarkMode ? '#A8D4BC' : P.forest },
            ]}
          >
            {savedFlash
              ? 'Saved! Sleep logged for today.'
              : `${formatTime12(todayEntry!.bedtime!)} → ${formatTime12(todayEntry!.wakeTime!)} · ${todayEntry!.hours}h`}
          </Text>
        </LinearGradient>
      ) : null}

      {/* Inner panel — same language as mood grid area */}
      <View
        style={[
          styles.panel,
          { backgroundColor: panelFill, borderColor: isDarkMode ? 'rgba(62,139,106,0.15)' : 'rgba(30,77,58,0.08)' },
        ]}
      >
        <View style={styles.timeRow}>
          <SleepTimePicker
            label="Bedtime"
            value={bedtime}
            onChange={setBedtime}
            accentColor={P.forest}
            isDarkMode={isDarkMode}
            chipBg={chipIdleBg}
            borderColor={chipBorder}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            placeholder="Set time"
            variant="cute"
            icon="moon"
          />
          <View style={styles.timeBridge}>
            {hours != null ? (
              <LinearGradient colors={[P.forest, P.forestLite]} style={styles.hoursBubble}>
                <Text style={styles.hoursNum}>{hours}</Text>
                <Text style={styles.hoursUnit}>hrs</Text>
              </LinearGradient>
            ) : (
              <View
                style={[
                  styles.hoursPlaceholder,
                  { borderColor: isDarkMode ? 'rgba(62,139,106,0.25)' : 'rgba(30,77,58,0.2)' },
                ]}
              >
                <Text style={styles.hoursPlaceholderEmoji}>💤</Text>
              </View>
            )}
          </View>
          <SleepTimePicker
            label="Wake up"
            value={wakeTime}
            onChange={setWakeTime}
            accentColor={P.gold}
            isDarkMode={isDarkMode}
            chipBg={chipIdleBg}
            borderColor={chipBorder}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            placeholder="Set time"
            variant="cute"
            icon="sun"
          />
        </View>

        {hours == null && (bedtime || wakeTime) ? (
          <Text style={[styles.hint, { color: textSecondary }]}>Set both times to see your hours ✨</Text>
        ) : null}

        <Text style={[styles.qualityTitle, { color: textSecondary }]}>How was your sleep?</Text>
        <View style={styles.qualityRow}>
          {QUALITY_OPTIONS.map((opt) => {
            const active = quality === opt.q;
            return (
              <TouchableOpacity
                key={opt.q}
                onPress={() => setQuality(active ? undefined : opt.q)}
                activeOpacity={0.85}
                style={[
                  styles.qualityChip,
                  {
                    backgroundColor: active
                      ? isDarkMode
                        ? P.forestLite + '33'
                        : P.white
                      : isDarkMode
                        ? '#1A2B23'
                        : P.cream,
                    borderColor: active ? P.forestLite : chipBorder,
                    transform: [{ scale: active ? 1.04 : 1 }],
                  },
                ]}
              >
                <Text style={styles.qualityEmoji}>{opt.emoji}</Text>
                <Text
                  style={[
                    styles.qualityLabel,
                    { color: active ? (isDarkMode ? P.goldLight : P.forest) : textSecondary },
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <Animated.View style={{ transform: [{ scale: saveScale }] }}>
        <TouchableOpacity
          onPress={handleLog}
          disabled={!canLog}
          activeOpacity={0.92}
          style={{ opacity: canLog ? 1 : 0.5 }}
        >
          <LinearGradient
            colors={canLog ? [P.forest, P.forestMid, P.forestLite] : ['#8A9A92', '#6B8279']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.logBtn}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.logBtnText}>{logged ? "Update tonight's sleep" : 'Save my sleep'}</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {insight ? (
        <View
          style={[
            styles.insightBox,
            {
              backgroundColor: isDarkMode ? P.gold + '14' : P.gold + '0D',
              borderColor: isDarkMode ? P.gold + '35' : P.gold + '30',
            },
          ]}
        >
          <Sparkles size={14} color={P.gold} strokeWidth={2} />
          <Text style={[styles.insightText, { color: textSecondary }]}>{insight}</Text>
        </View>
      ) : null}

      <TouchableOpacity
        onPress={() => router.push('/wellness')}
        style={[
          styles.wellnessLink,
          { backgroundColor: isDarkMode ? P.forest + '18' : P.forest + '08' },
        ]}
        activeOpacity={0.85}
      >
        <Text style={[styles.wellnessLinkText, { color: P.forestLite }]}>View wellness insights</Text>
        <ChevronRight size={16} color={P.forestLite} strokeWidth={2.5} />
      </TouchableOpacity>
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
    bottom: 48,
    left: -25,
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
    zIndex: 1,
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
  headText: { flex: 1, minWidth: 0 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    fontFamily: 'serif',
    letterSpacing: -0.35,
  },
  cuteBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 100,
    borderWidth: 1,
  },
  cuteBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  sub: {
    fontSize: 12,
    lineHeight: 17,
  },
  savedRibbon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
    zIndex: 1,
  },
  savedEmoji: { fontSize: 15 },
  savedText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
  },
  panel: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 12,
    marginBottom: 14,
    zIndex: 1,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  timeBridge: {
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 16,
  },
  hoursBubble: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: P.forest,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
      },
      android: { elevation: 3 },
    }),
  },
  hoursNum: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 17,
  },
  hoursUnit: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 8,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  hoursPlaceholder: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hoursPlaceholderEmoji: { fontSize: 17, opacity: 0.45 },
  hint: {
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 10,
    fontStyle: 'italic',
  },
  qualityTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginTop: 4,
  },
  qualityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  qualityChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  qualityEmoji: { fontSize: 20, marginBottom: 3 },
  qualityLabel: { fontSize: 10, fontWeight: '700' },
  logBtn: {
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 14,
    marginBottom: 10,
    zIndex: 1,
    ...Platform.select({
      ios: {
        shadowColor: P.forest,
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.22,
        shadowRadius: 10,
      },
      android: { elevation: 4 },
    }),
  },
  logBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
  },
  insightBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    zIndex: 1,
  },
  insightText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  wellnessLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 11,
    borderRadius: 12,
    zIndex: 1,
  },
  wellnessLinkText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
