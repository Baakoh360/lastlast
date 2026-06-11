import React, { useState, useRef, useEffect } from 'react';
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
import { ResourceCard } from '@/components/ResourceCard';
import { EmergencyButton } from '@/components/EmergencyButton';
import { useTheme } from '@/store/theme-store';
import { useResourceStore } from '@/store/resource-store';
import { resourcesPool } from '@/data/resources-pool';
import { ResourceType } from '@/types';
import { BookOpen, Video, Mic, Activity, Sparkles, AlertCircle } from 'lucide-react-native';

const POOL_NO_CRISIS = resourcesPool.filter((r) => r.category !== 'crisis');

function getDisplayLimit(type: ResourceType | 'all'): number {
  if (type === 'all') return POOL_NO_CRISIS.length;
  return POOL_NO_CRISIS.filter((r) => r.type === type).length;
}

// ─── Palette ──────────────────────────────────────────────────────────────────
const P = {
  forest:     '#1A4A34',
  forestMid:  '#2D6B52',
  forestLite: '#3E8B6A',
  terra:      '#B85C38',
  gold:       '#C08B3A',
  goldLight:  '#E8BA6A',
  danger:     '#B33A3A',
  dangerLite: '#D45C5C',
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
  forestA08:  '#1A4A3414',
  forestA10:  '#1A4A341A',
  forestA18:  '#1A4A342E',
  forestA25:  '#1A4A3440',
  dangerA10:  '#B33A3A1A',
  dangerA22:  '#B33A3A38',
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

// ─── StatPill ────────────────────────────────────────────────────────────────
function StatPill({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <View style={S.statPill}>
      <View style={S.statPillIcon}>{icon}</View>
      <Text style={S.statPillValue}>{value}</Text>
      <Text style={S.statPillLabel}>{label}</Text>
    </View>
  );
}

// ─── FilterChip ──────────────────────────────────────────────────────────────
function FilterChip({
  label,
  icon,
  active,
  onPress,
  txtSec,
  cardBg,
  border,
}: {
  label: string;
  icon: React.ReactNode;
  active: boolean;
  onPress: () => void;
  txtSec: string;
  cardBg: string;
  border: string;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.91, duration: 75, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1,    duration: 140, useNativeDriver: true }),
    ]).start();
    onPress();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      {active ? (
        <TouchableOpacity onPress={handlePress} activeOpacity={0.9} style={S.chipActiveWrap}>
          <LinearGradient
            colors={[P.forest, P.forestLite]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={S.chipActiveGrad}
          >
            <View style={{ marginRight: 5 }}>{icon}</View>
            <Text style={S.chipActiveText}>{label}</Text>
          </LinearGradient>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          onPress={handlePress}
          activeOpacity={0.75}
          style={[S.chip, { backgroundColor: cardBg, borderColor: border }]}
        >
          <View style={{ marginRight: 5 }}>{icon}</View>
          <Text style={[S.chipText, { color: txtSec }]}>{label}</Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function ResourcesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDarkMode } = useTheme();
  const [selectedType, setSelectedType] = useState<ResourceType | 'all'>('all');
  const getResourcesToShow = useResourceStore((s) => s.getResourcesToShow);

  const filteredResources = getResourcesToShow(
    POOL_NO_CRISIS,
    selectedType,
    getDisplayLimit(selectedType)
  );

  // Actual counts from pool (no crisis)
  const articleCount = POOL_NO_CRISIS.filter((r) => r.type === 'article').length;
  const videoCount = POOL_NO_CRISIS.filter((r) => r.type === 'video').length;
  const exerciseCount = POOL_NO_CRISIS.filter((r) => r.type === 'exercise').length;

  const categories: { id: ResourceType | 'all'; label: string; icon: React.ReactNode }[] = [
    { id: 'all',      label: 'All',       icon: <Sparkles  size={13} color={selectedType === 'all'      ? P.white : P.mid} strokeWidth={2} /> },
    { id: 'article',  label: 'Articles',  icon: <BookOpen  size={13} color={selectedType === 'article'  ? P.white : P.mid} strokeWidth={2} /> },
    { id: 'video',    label: 'Videos',    icon: <Video     size={13} color={selectedType === 'video'    ? P.white : P.mid} strokeWidth={2} /> },
    { id: 'audio',    label: 'Audio',     icon: <Mic       size={13} color={selectedType === 'audio'    ? P.white : P.mid} strokeWidth={2} /> },
    { id: 'exercise', label: 'Exercises', icon: <Activity  size={13} color={selectedType === 'exercise' ? P.white : P.mid} strokeWidth={2} /> },
  ];

  // Theme tokens
  const bg      = isDarkMode ? P.darkBg    : P.cream;
  const cardBg  = isDarkMode ? P.darkCard  : P.warmWhite;
  const card2Bg = isDarkMode ? P.darkCard2 : P.warmWhite;
  const txtPrim = isDarkMode ? '#EEF2EF'   : P.charcoal;
  const txtSec  = isDarkMode ? '#7A9A8E'   : P.mid;
  const txtMut  = isDarkMode ? '#4A6B5E'   : P.muted;
  const border  = isDarkMode ? 'rgba(62,139,106,0.15)' : 'rgba(26,74,52,0.08)';

  // Crisis card colours
  const crisisBg     = isDarkMode ? 'rgba(179,58,58,0.12)' : '#FFF5F5';
  const crisisBorder = isDarkMode ? P.dangerA22 : 'rgba(179,58,58,0.2)';
  const crisisTtl    = isDarkMode ? '#F09090' : '#7A1C1C';
  const crisisSub    = isDarkMode ? '#C07070' : '#9B4444';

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

            <View style={S.eyebrowRow}>
              <View style={S.eyebrowPill}>
                <Text style={S.eyebrowPillText}>Learn & Grow</Text>
              </View>
            </View>

            <Text style={S.heroTitle}>
              Wellness{'\n'}
              <Text style={{ color: P.goldLight, fontStyle: 'italic' }}>Resources</Text>
            </Text>
            <Text style={S.heroSub}>
              Articles, videos, exercises and tools to support your mental wellness journey.
            </Text>

            <View style={S.statsRow}>
              <StatPill
                icon={<BookOpen size={15} color={P.goldLight} strokeWidth={2} />}
                value={String(articleCount)}
                label="Articles"
              />
              <StatPill
                icon={<Video size={15} color={P.goldLight} strokeWidth={2} />}
                value={String(videoCount)}
                label="Videos"
              />
              <StatPill
                icon={<Activity size={15} color={P.goldLight} strokeWidth={2} />}
                value={String(exerciseCount)}
                label="Exercises"
              />
            </View>
          </LinearGradient>
        </FadeSlide>

        {/* ── Crisis Card — floats off hero ─────────────────────────────── */}
        <FadeSlide delay={70}>
          <View style={S.crisisWrap}>
            <TouchableOpacity
              activeOpacity={0.92}
              onPress={() => router.push('/crisis')}
              style={[S.crisisCard, { backgroundColor: crisisBg, borderColor: crisisBorder }]}
            >
              <View style={[S.crisisIconWrap, { backgroundColor: P.dangerA10, borderColor: P.dangerA22 }]}>
                <AlertCircle size={22} color={P.danger} strokeWidth={2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[S.crisisTitle, { color: crisisTtl }]}>
                  Need immediate help?
                </Text>
                <Text style={[S.crisisSub, { color: crisisSub }]}>
                  Ghana & Nigeria emergency & mental health lines — tap to call.
                </Text>
                <EmergencyButton label="Open crisis support" />
              </View>
            </TouchableOpacity>
          </View>
        </FadeSlide>

        {/* ── Category chips ─────────────────────────────────────────────── */}
        <FadeSlide delay={120}>
          <View style={S.filterSection}>
            <Text style={[S.filterLabel, { color: txtMut }]}>Category</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={S.chipsList}
            >
              {categories.map((cat) => (
                <FilterChip
                  key={cat.id}
                  label={cat.label}
                  icon={cat.icon}
                  active={selectedType === cat.id}
                  onPress={() => setSelectedType(cat.id)}
                  txtSec={txtSec}
                  cardBg={cardBg}
                  border={border}
                />
              ))}
            </ScrollView>
          </View>
        </FadeSlide>

        {/* ── Results head ─────────────────────────────────────────────── */}
        <FadeSlide delay={150}>
          <View style={S.resultsHead}>
            <Text style={[S.resultsCount, { color: txtSec }]}>
              <Text style={{ color: txtPrim, fontWeight: '800' }}>{filteredResources.length}</Text>
              {' '}resource{filteredResources.length !== 1 ? 's' : ''} found
            </Text>
          </View>
        </FadeSlide>

        {/* ── Resource cards ─────────────────────────────────────────────── */}
        <View style={S.cardsList}>
          {filteredResources.length > 0 ? (
            filteredResources.map((resource, index) => (
              <FadeSlide key={resource.id} delay={180 + index * 50}>
                <View style={S.cardWrap}>
                  <ResourceCard
                    resource={resource}
                    index={index}
                    featured={index === 0 && selectedType === 'all'}
                  />
                </View>
              </FadeSlide>
            ))
          ) : (
            <FadeSlide delay={180}>
              <View style={[S.empty, { backgroundColor: card2Bg, borderColor: border }]}>
                <View style={[S.emptyRing, { borderColor: P.forestA25 }]}>
                  <View style={[S.emptyFill, { backgroundColor: P.forestA10 }]}>
                    <Text style={{ fontSize: 28 }}>📚</Text>
                  </View>
                </View>
                <Text style={[S.emptyTitle, { color: txtPrim }]}>No resources found</Text>
                <Text style={[S.emptySub, { color: txtSec }]}>
                  Try selecting a different category to see more content.
                </Text>
              </View>
            </FadeSlide>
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
  hero: {
    paddingTop: 48, paddingBottom: 36, paddingHorizontal: 24,
    position: 'relative', overflow: 'hidden',
  },
  blob1: { position: 'absolute', top: -50, right: -50, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(62,139,106,0.2)' },
  blob2: { position: 'absolute', bottom: -40, left: -20, width: 130, height: 130, borderRadius: 65, backgroundColor: 'rgba(184,92,56,0.15)' },
  blob3: { position: 'absolute', top: 30, left: '40%', width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(192,139,58,0.16)' },

  eyebrowRow:      { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  eyebrowPill:     { backgroundColor: 'rgba(192,139,58,0.22)', borderWidth: 1, borderColor: 'rgba(232,186,106,0.38)', borderRadius: 100, paddingVertical: 5, paddingHorizontal: 14 },
  eyebrowPillText: { fontSize: 10, fontWeight: '700', letterSpacing: 1.3, textTransform: 'uppercase', color: '#E8BA6A' },

  heroTitle: { fontSize: 40, fontWeight: '900', letterSpacing: -0.8, lineHeight: 46, color: '#F0EDE8', marginBottom: 12 },
  heroSub:   { fontSize: 13, color: 'rgba(200,220,210,0.7)', lineHeight: 20, maxWidth: 270, marginBottom: 30 },

  // Stat pills
  statsRow:      { flexDirection: 'row', gap: 8 },
  statPill:      { flex: 1, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.09)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.13)', borderRadius: 18, paddingVertical: 14, paddingHorizontal: 8 },
  statPillIcon:  { marginBottom: 5 },
  statPillValue: { fontSize: 20, fontWeight: '800', color: '#F0EDE8', letterSpacing: -0.4, marginBottom: 2 },
  statPillLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', color: 'rgba(200,220,210,0.55)' },

  // Crisis card
  crisisWrap: {
    marginHorizontal: 14, marginTop: -20,
    shadowColor: P.danger,
    shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.14, shadowRadius: 24, elevation: 10,
    marginBottom: 20,
  },
  crisisCard:     { borderRadius: 22, borderWidth: 1.5, padding: 20, flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  crisisIconWrap: { width: 48, height: 48, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  crisisTitle:    { fontSize: 15, fontWeight: '800', marginBottom: 4 },
  crisisSub:      { fontSize: 12, lineHeight: 18, marginBottom: 12 },

  // Filter chips
  filterSection: { paddingHorizontal: 14, marginBottom: 14 },
  filterLabel:   { fontSize: 9, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 9 },
  chipsList:     { gap: 8, paddingRight: 8 },

  chip:           { flexDirection: 'row', alignItems: 'center', borderRadius: 100, borderWidth: 1.5, paddingVertical: 8, paddingHorizontal: 16 },
  chipText:       { fontSize: 12, fontWeight: '600' },
  chipActiveWrap: { borderRadius: 100, overflow: 'hidden', shadowColor: P.forest, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.28, shadowRadius: 10, elevation: 5 },
  chipActiveGrad: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 16 },
  chipActiveText: { fontSize: 12, fontWeight: '700', color: '#F0EDE8' },

  // Results
  resultsHead:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, marginBottom: 10 },
  resultsCount: { fontSize: 13 },

  // Cards
  cardsList: { paddingHorizontal: 14 },
  cardWrap:  { marginBottom: 16 },

  // Empty
  empty:      { borderRadius: 26, borderWidth: 1, padding: 38, alignItems: 'center', marginTop: 8 },
  emptyRing:  { width: 86, height: 86, borderRadius: 43, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  emptyFill:  { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 19, fontWeight: '800', letterSpacing: -0.3, marginBottom: 8 },
  emptySub:   { fontSize: 14, textAlign: 'center', lineHeight: 21, paddingHorizontal: 8 },
});