import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { TherapistCard } from '@/components/TherapistCard';
import { useTheme } from '@/store/theme-store';
import { therapists } from '@/mocks/therapists';
import { Search, X, SlidersHorizontal, Users, Star, Clock } from 'lucide-react-native';

// ─── Palette ──────────────────────────────────────────────────────────────────
const P = {
  forest:     '#1A4A34',
  forestMid:  '#2D6B52',
  forestLite: '#3E8B6A',
  terra:      '#B85C38',
  terraLite:  '#D4724E',
  gold:       '#C08B3A',
  goldLight:  '#E8BA6A',
  cream:      '#FAF7F0',
  sand:       '#EDE6D4',
  sand2:      '#E0D5BE',
  warmWhite:  '#FFFEFB',
  charcoal:   '#1A2218',
  mid:        '#5B7265',
  muted:      '#8FA89E',
  accentGreen:'#4CAF7A',
  white:      '#FFFFFF',
  // Dark
  darkBg:     '#111B15',
  darkCard:   '#182317',
  darkCard2:  '#1E2D22',
  // Alphas
  forestA08:  '#1A4A3414',
  forestA10:  '#1A4A341A',
  forestA12:  '#1A4A341F',
  forestA18:  '#1A4A342E',
  forestA25:  '#1A4A3440',
  terraA10:   '#B85C381A',
  goldA15:    '#C08B3A26',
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

  React.useEffect(() => {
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

// ─── LiveDot ─────────────────────────────────────────────────────────────────
function LiveDot() {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scale,   { toValue: 1.5, duration: 800, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.4, duration: 800, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(scale,   { toValue: 1,   duration: 800, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1,   duration: 800, useNativeDriver: true }),
        ]),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[S.liveDot, { transform: [{ scale }], opacity }]}
    />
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
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.92, duration: 80, useNativeDriver: true }),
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
            <Text style={S.chipActiveText}>{label}</Text>
          </LinearGradient>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          onPress={handlePress}
          activeOpacity={0.75}
          style={S.chip}
        >
          <Text style={S.chipText}>{label}</Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function TherapistsScreen() {
  const insets = useSafeAreaInsets();
  const { isDarkMode } = useTheme();
  const [searchQuery,       setSearchQuery]       = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);

  const allSpecialties = Array.from(
    new Set(therapists.flatMap(t => t.specialties))
  ).sort();

  const filtered = therapists.filter(t => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      q === '' ||
      t.name.toLowerCase().includes(q) ||
      t.specialties.some(s => s.toLowerCase().includes(q));
    const matchSpec =
      selectedSpecialty === null || t.specialties.includes(selectedSpecialty);
    return matchSearch && matchSpec;
  });

  const toggleSpecialty = useCallback(
    (s: string) => setSelectedSpecialty(prev => (prev === s ? null : s)),
    []
  );

  // Theme tokens
  const bg        = isDarkMode ? P.darkBg    : P.cream;
  const cardBg    = isDarkMode ? P.darkCard  : P.warmWhite;
  const card2Bg   = isDarkMode ? P.darkCard2 : P.warmWhite;
  const txtPrim   = isDarkMode ? '#EEF2EF'   : P.charcoal;
  const txtSec    = isDarkMode ? '#7A9A8E'   : P.mid;
  const txtMut    = isDarkMode ? '#4A6B5E'   : P.muted;
  const border    = isDarkMode ? 'rgba(62,139,106,0.15)' : 'rgba(26,74,52,0.08)';
  const inputBg   = isDarkMode ? P.darkCard  : P.cream;
  const chipBg    = isDarkMode ? P.darkCard2 : P.cream;
  const chipBorder= isDarkMode ? 'rgba(62,139,106,0.2)'  : P.sand2;

  return (
    <SafeAreaView style={[S.root, { backgroundColor: bg }]} edges={[]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]}
      >

        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <FadeSlide delay={0}>
          <LinearGradient
            colors={isDarkMode ? [P.darkCard2, '#0E1A12'] : [P.forest, '#0E2A1C']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[S.hero, { paddingTop: insets.top + 40 }]}
          >
            {/* Decorative blobs */}
            <View style={S.blob1} />
            <View style={S.blob2} />
            <View style={S.blob3} />

            {/* Eyebrow */}
            <View style={S.eyebrowRow}>
              <View style={S.eyebrowPill}>
                <Text style={S.eyebrowPillText}>Professionals</Text>
              </View>
              <LiveDot />
            </View>

            {/* Title */}
            <Text style={S.heroTitle}>
              Find Your{'\n'}
              <Text style={{ color: P.goldLight, fontStyle: 'italic' }}>Therapist</Text>
            </Text>
            <Text style={S.heroSub}>
              Connect with licensed professionals who genuinely care about your wellbeing.
            </Text>

            {/* Stats */}
            <View style={S.statsRow}>
              <StatPill
                icon={<Users size={16} color={P.goldLight} strokeWidth={2} />}
                value={String(therapists.length)}
                label="Available"
              />
              <StatPill
                icon={<Star size={16} color={P.goldLight} strokeWidth={2} fill={P.goldLight} />}
                value={therapists.length ? (therapists.reduce((s, t) => s + (t.rating ?? 0), 0) / therapists.length).toFixed(1) : '—'}
                label="Avg rating"
              />
              <StatPill
                icon={<Clock size={16} color={P.goldLight} strokeWidth={2} />}
                value="48h"
                label="Avg reply"
              />
            </View>
          </LinearGradient>
        </FadeSlide>

        {/* ── Floating Search Card (sticky) ─────────────────────────────── */}
        <View style={{ backgroundColor: bg, paddingBottom: 6 }}>
          <FadeSlide delay={80}>
            <View style={[S.searchCard, { backgroundColor: cardBg }]}>

              {/* Search bar */}
              <View style={[S.searchBar, { backgroundColor: inputBg, borderColor: chipBorder }]}>
                <Search size={16} color={txtMut} strokeWidth={2.2} />
                <TextInput
                  style={[S.searchInput, { color: txtPrim }]}
                  placeholder="Search by name or specialty…"
                  placeholderTextColor={txtMut}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 ? (
                  <TouchableOpacity
                    onPress={() => setSearchQuery('')}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <X size={15} color={txtSec} strokeWidth={2.2} />
                  </TouchableOpacity>
                ) : (
                  <View style={[S.foundBadge, { backgroundColor: P.forestA10 }]}>
                    <Text style={[S.foundBadgeText, { color: P.forest }]}>
                      {filtered.length} found
                    </Text>
                  </View>
                )}
              </View>

              {/* Specialty chips */}
              <Text style={[S.filterLabel, { color: txtMut }]}>Specialty</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={S.chipsList}
              >
                <FilterChip
                  label="All"
                  active={selectedSpecialty === null}
                  onPress={() => setSelectedSpecialty(null)}
                />
                {allSpecialties.map(s => (
                  <FilterChip
                    key={s}
                    label={s}
                    active={selectedSpecialty === s}
                    onPress={() => toggleSpecialty(s)}
                  />
                ))}
              </ScrollView>
            </View>
          </FadeSlide>

          {/* Results header */}
          <View style={S.resultsHead}>
            <Text style={[S.resultsCount, { color: txtSec }]}>
              <Text style={{ color: txtPrim, fontWeight: '800' }}>{filtered.length}</Text>
              {' '}therapist{filtered.length !== 1 ? 's' : ''} found
            </Text>
            <TouchableOpacity style={[S.sortBtn, { backgroundColor: P.forestA10 }]} activeOpacity={0.8}>
              <SlidersHorizontal size={12} color={P.forest} strokeWidth={2.5} />
              <Text style={[S.sortText, { color: P.forest }]}>Sort</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Cards ────────────────────────────────────────────────────── */}
        <View style={S.cardsList}>
          {filtered.length > 0 ? (
            filtered.map((therapist, index) => (
              <FadeSlide key={therapist.id} delay={60 + index * 55}>
                <TherapistCard therapist={therapist} index={index} />
              </FadeSlide>
            ))
          ) : (
            <FadeSlide delay={80}>
              <View style={[S.empty, { backgroundColor: card2Bg, borderColor: border }]}>
                <View style={[S.emptyRing, { borderColor: P.forestA25 }]}>
                  <View style={[S.emptyFill, { backgroundColor: P.forestA10 }]}>
                    <Search size={30} color={P.forest} strokeWidth={1.8} />
                  </View>
                </View>
                <Text style={[S.emptyTitle, { color: txtPrim }]}>No therapists found</Text>
                <Text style={[S.emptySub, { color: txtSec }]}>
                  Try adjusting your search or removing a specialty filter.
                </Text>
                <TouchableOpacity
                  onPress={() => { setSearchQuery(''); setSelectedSpecialty(null); }}
                  style={[S.emptyBtn, { backgroundColor: P.forestA10, borderColor: P.forestA18 }]}
                  activeOpacity={0.8}
                >
                  <Text style={[S.emptyBtnText, { color: P.forest }]}>Clear filters</Text>
                </TouchableOpacity>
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
    paddingTop: 40, paddingBottom: 32, paddingHorizontal: 24,
    position: 'relative', overflow: 'hidden',
  },
  blob1: {
    position: 'absolute', top: -40, right: -40,
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(62,139,106,0.22)',
  },
  blob2: {
    position: 'absolute', bottom: -50, left: -30,
    width: 150, height: 150, borderRadius: 75,
    backgroundColor: 'rgba(184,92,56,0.16)',
  },
  blob3: {
    position: 'absolute', top: 24, left: '40%',
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(192,139,58,0.14)',
  },

  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  eyebrowPill: {
    backgroundColor: 'rgba(192,139,58,0.22)',
    borderWidth: 1, borderColor: 'rgba(232,186,106,0.35)',
    borderRadius: 100, paddingVertical: 5, paddingHorizontal: 14,
  },
  eyebrowPillText: {
    fontSize: 10, fontWeight: '700', letterSpacing: 1.3,
    textTransform: 'uppercase', color: '#E8BA6A',
  },
  liveDot: {
    width: 7, height: 7, borderRadius: 4,
    backgroundColor: '#4CAF7A',
  },

  heroTitle: {
    fontSize: 40, fontWeight: '900', letterSpacing: -0.8,
    lineHeight: 46, color: '#F0EDE8', marginBottom: 12,
  },
  heroSub: {
    fontSize: 13, color: 'rgba(200,220,210,0.72)',
    lineHeight: 20, maxWidth: 280, marginBottom: 28,
  },

  // Stat pills
  statsRow:      { flexDirection: 'row', gap: 8 },
  statPill: {
    flex: 1, alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.13)',
    borderRadius: 18, paddingVertical: 14, paddingHorizontal: 8,
  },
  statPillIcon:  { marginBottom: 4 },
  statPillValue: {
    fontSize: 20, fontWeight: '800', color: '#F0EDE8',
    letterSpacing: -0.4, marginBottom: 2,
  },
  statPillLabel: {
    fontSize: 9, fontWeight: '700', letterSpacing: 0.8,
    textTransform: 'uppercase', color: 'rgba(200,220,210,0.55)',
  },

  // Floating search card
  searchCard: {
    marginHorizontal: 14,
    marginTop: -20,
    borderRadius: 26,
    padding: 18,
    shadowColor: '#1A4A34',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 28,
    elevation: 12,
  },

  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderRadius: 15, borderWidth: 1.5,
    paddingHorizontal: 15, paddingVertical: 13,
    marginBottom: 16,
  },
  searchInput: { flex: 1, fontSize: 14 },
  foundBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 9 },
  foundBadgeText: { fontSize: 11, fontWeight: '700' },

  filterLabel: {
    fontSize: 9, fontWeight: '700', letterSpacing: 1,
    textTransform: 'uppercase', marginBottom: 9,
  },
  chipsList: { gap: 7, paddingRight: 4 },

  chip: {
    borderRadius: 100, borderWidth: 1.5, borderColor: '#E0D5BE',
    backgroundColor: '#FAF7F0', paddingVertical: 8, paddingHorizontal: 16,
  },
  chipText: { fontSize: 12, fontWeight: '600', color: '#5B7265' },

  chipActiveWrap: {
    borderRadius: 100, overflow: 'hidden',
    shadowColor: '#1A4A34', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28, shadowRadius: 10, elevation: 5,
  },
  chipActiveGrad: { paddingVertical: 8, paddingHorizontal: 16 },
  chipActiveText: { fontSize: 12, fontWeight: '700', color: '#F0EDE8' },

  // Results head
  resultsHead: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 22, paddingTop: 16, paddingBottom: 4,
  },
  resultsCount: { fontSize: 13 },
  sortBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingVertical: 7, paddingHorizontal: 13, borderRadius: 11,
  },
  sortText: { fontSize: 12, fontWeight: '700' },

  // Cards
  cardsList: { paddingHorizontal: 14, paddingTop: 8 },

  // Empty
  empty: {
    borderRadius: 26, borderWidth: 1, padding: 36,
    alignItems: 'center', marginTop: 8,
  },
  emptyRing: {
    width: 84, height: 84, borderRadius: 42, borderWidth: 1.5,
    borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center',
    marginBottom: 20,
  },
  emptyFill: {
    width: 62, height: 62, borderRadius: 31,
    alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { fontSize: 19, fontWeight: '800', letterSpacing: -0.3, marginBottom: 8 },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 21, marginBottom: 22, paddingHorizontal: 8 },
  emptyBtn: { paddingVertical: 12, paddingHorizontal: 26, borderRadius: 15, borderWidth: 1 },
  emptyBtnText: { fontSize: 13, fontWeight: '800' },
});