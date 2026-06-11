import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Dimensions,
  Easing,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { TodaysMoodCard } from '@/components/TodaysMoodCard';
import { SleepLogCard } from '@/components/SleepLogCard';
import { TherapistCard } from '@/components/TherapistCard';
import { ResourceCard } from '@/components/ResourceCard';
import { EmergencyButton } from '@/components/EmergencyButton';
import { useTheme } from '@/store/theme-store';
import { useAuthStore } from '@/store/auth-store';
import { useMoodStore } from '@/store/mood-store';
import { therapists } from '@/mocks/therapists';
import { resourcesPool } from '@/data/resources-pool';
import { useResourceStore } from '@/store/resource-store';
import { getWellnessData } from '@/lib/wellness';
import { getMoodInsight } from '@/lib/mood-notifications';
import { getTodaysQuote } from '@/lib/daily-quotes';
import { useQuoteStore } from '@/store/quote-store';
import { DailyQuoteModal } from '@/components/DailyQuoteModal';
import type { WellnessData } from '@/types';
import {
  ChevronRight, PenLine, BookMarked,
  MessageCircle, TrendingUp, Phone,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

// ─── Unified design palette ──────────────────────────────────────────────────
//
// Three base hues drive everything:
//   Forest  #1E4D3A  →  brand, calm authority
//   Terra   #B85C38  →  warm accent, attention
//   Gold    #C08B3A  →  secondary accent, positivity
//
// All tints are derived as the base color + 2-char hex alpha so they blend
// correctly on both light (cream) and dark surfaces without any purple cast.

const P = {
  // Hues
  forest:       '#1E4D3A',
  forestMid:    '#2D6B52',
  forestLite:   '#3E8A6A',
  terra:        '#B85C38',
  terraLite:    '#D4724E',
  gold:         '#C08B3A',

  // Neutrals
  cream:        '#FAF7F2',
  sand:         '#EDE5D5',
  sandDeep:     '#E3D8C8',
  white:        '#FFFFFF',

  // Dark mode surfaces
  darkBg:       '#131D18',
  darkCard:     '#1A2B23',
  darkCardAlt:  '#1F3328',

  // Text
  charcoal:     '#1A2621',
  mid:          '#6B8279',

  // Semantic
  danger:       '#B33A3A',
  success:      '#2A7A50',

  // ── Alpha tints (base + opacity in hex) ──────────────────────────────────
  // Forest
  forestA08:    '#1E4D3A14',   // 8%  — subtle bg fill
  forestA12:    '#1E4D3A1F',   // 12% — pill bg
  forestA20:    '#1E4D3A33',   // 20% — icon circle
  forestA28:    '#1E4D3A47',   // 28%

  // Terra
  terraA08:     '#B85C3814',
  terraA15:     '#B85C3826',
  terraA25:     '#B85C3840',

  // Danger
  dangerA08:    '#B33A3A14',
  dangerA12:    '#B33A3A1F',
  dangerA22:    '#B33A3A38',
  dangerA35:    '#B33A3A59',

  // Success
  successA08:   '#2A7A5014',
  successA20:   '#2A7A5033',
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
      ]).start()
    , delay);
    return () => clearTimeout(t);
  }, []);
  return (
    <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }] }}>
      {children}
    </Animated.View>
  );
}

// ─── Pill ─────────────────────────────────────────────────────────────────────
function Pill({ label, fg, bg, border }: { label: string; fg: string; bg: string; border: string }) {
  return (
    <View style={[S.pill, { backgroundColor: bg, borderColor: border }]}>
      <Text style={[S.pillText, { color: fg }]}>{label}</Text>
    </View>
  );
}

// ─── Section header ───────────────────────────────────────────────────────────
function SectionHead({ title, sub, dotColor = P.terra, onSeeAll }: {
  title: string; sub?: string; dotColor?: string; onSeeAll?: () => void;
}) {
  return (
    <View style={S.secHead}>
      <View style={S.secLeft}>
        <View style={[S.secDot, { backgroundColor: dotColor }]} />
        <View>
          <Text style={S.secTitle}>{title}</Text>
          {sub ? <Text style={S.secSub}>{sub}</Text> : null}
        </View>
      </View>
      {onSeeAll && (
        <TouchableOpacity onPress={onSeeAll} style={S.seeAllBtn} activeOpacity={0.7}>
          <Text style={S.seeAllText}>See all</Text>
          <ChevronRight size={13} color={P.forest} strokeWidth={2.5} />
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Insight banner ───────────────────────────────────────────────────────────
function InsightBanner({ icon, title, body, accent, bgTint, onPress }: {
  icon: React.ReactNode; title: string; body: string;
  accent: string; bgTint: string; onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.88}
      style={[S.insight, { backgroundColor: bgTint, borderLeftColor: accent }]}
    >
      <View style={[S.insightIcon, { backgroundColor: accent + '2A' }]}>{icon}</View>
      <View style={S.insightBody}>
        <Text style={S.insightTitle}>{title}</Text>
        <Text style={S.insightText}>{body}</Text>
      </View>
      <View style={[S.insightArrow, { backgroundColor: accent + '1C' }]}>
        <ChevronRight size={14} color={accent} strokeWidth={2.5} />
      </View>
    </TouchableOpacity>
  );
}

// ─── Action tile ─────────────────────────────────────────────────────────────
function ActionTile({ icon, label, sub, gradColors, iconBg, labelColor, subColor, shadowColor, onPress }: {
  icon: React.ReactNode; label: string; sub: string;
  gradColors: readonly [string, string]; iconBg: string;
  labelColor: string; subColor: string; shadowColor: string; onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.84}
      style={[S.actionTile, { shadowColor }]}
    >
      <LinearGradient colors={gradColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={S.actionGrad}>
        <View style={[S.actionIconWrap, { backgroundColor: iconBg }]}>{icon}</View>
        <Text style={[S.actionLabel, { color: labelColor }]}>{label}</Text>
        <Text style={[S.actionSub,   { color: subColor   }]}>{sub}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const router  = useRouter();
  const { isDarkMode } = useTheme();
  const user    = useAuthStore(s => s.user);
  const userId  = user?.id;
  const moodStoreEntries   = useMoodStore(s => s.entries);

  const [wellness,        setWellness]        = useState<WellnessData | null>(null);
  const [wellnessLoading, setWellnessLoading] = useState(!!userId);
  const [showQuoteModal,  setShowQuoteModal]  = useState(false);

  const hasShownQuoteToday  = useQuoteStore(s => s.hasShownQuoteToday);
  const markQuoteShownToday = useQuoteStore(s => s.markQuoteShownToday);
  const todaysQuote = useMemo(() => getTodaysQuote(), []);

  const { showTherapistPrompt, showKeepItUpPrompt } = useMemo(() => {
    const mapped = moodStoreEntries.map((e: any) => ({ date: e.date ?? e.timestamp ?? '', mood: e.mood }));
    return getMoodInsight(mapped);
  }, [moodStoreEntries]);

  useEffect(() => {
    if (hasShownQuoteToday()) return;
    const t = setTimeout(() => setShowQuoteModal(true), 600);
    return () => clearTimeout(t);
  }, [hasShownQuoteToday]);

  useEffect(() => {
    if (!userId) { setWellness(null); setWellnessLoading(false); return; }
    setWellnessLoading(true);
    setWellness(getWellnessData());
    setWellnessLoading(false);
  }, [userId]);

  const tod = useCallback(() => {
    const h = new Date().getHours();
    return h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
  }, []);
  const todEmoji = useCallback(() => {
    const h = new Date().getHours();
    return h < 12 ? '🌤' : h < 18 ? '☀️' : '🌙';
  }, []);

  const firstName = user?.username?.split(' ')[0] || 'there';
  const featuredTherapists  = therapists.slice(0, 4);
  const getResourcesToShow  = useResourceStore(s => s.getResourcesToShow);
  const poolNoCrisis        = useMemo(() => resourcesPool.filter((r: any) => r.category !== 'crisis'), []);
  const featuredResources   = getResourcesToShow(
    poolNoCrisis.filter((r) => r.type === 'article'),
    'article',
    4
  );
  // Resolved surface tokens
  const bg       = isDarkMode ? P.darkBg    : P.cream;
  const cardBg   = isDarkMode ? P.darkCard  : P.white;
  const sandBg   = isDarkMode ? P.darkCardAlt : P.sand;
  const sandBg2  = isDarkMode ? '#243320'   : P.sandDeep;
  const txtPrim  = isDarkMode ? '#EEF2EF'  : P.charcoal;
  const txtSec   = isDarkMode ? '#7A9A8E'  : P.mid;
  const bord     = isDarkMode ? 'rgba(62,138,106,0.18)' : 'rgba(30,77,58,0.09)';

  return (
    <SafeAreaView style={[S.root, { backgroundColor: bg }]} edges={['top']}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />

      <DailyQuoteModal
        visible={showQuoteModal}
        quote={todaysQuote}
        onClose={() => { setShowQuoteModal(false); markQuoteShownToday(); }}
      />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={[S.scroll, { paddingBottom: 120 }]} showsVerticalScrollIndicator={false}>

        {/* Hero */}
        <FadeSlide delay={0}>
          <LinearGradient
            colors={[P.forest, P.forestMid, P.forestLite]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={S.hero}
          >
            {/* Deco circles — white tint + terra brown */}
            <View style={S.deco1} />
            <View style={S.deco2} />
            <View style={S.deco3} />
            <View style={[S.decoTerra, { backgroundColor: 'rgba(184,92,56,0.15)' }]} />

            <View style={S.heroTop}>
              <View>
                <Text style={S.heroTime}>{todEmoji()} Good {tod()}</Text>
                <Text style={S.heroName}>{firstName}</Text>
              </View>
              <TouchableOpacity onPress={() => router.push('/(tabs)/journal')} style={S.heroDate} activeOpacity={0.8}>
                <Text style={S.heroDateTxt}>
                  {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={S.heroRule} />
            <Text style={S.heroTagline}>Your peace starts with a single moment of awareness.</Text>
          </LinearGradient>
        </FadeSlide>

        {/* Mood card */}
        <FadeSlide delay={80}>
          <TodaysMoodCard
            isDarkMode={isDarkMode}
            cardBg={cardBg}
            borderColor={bord}
            textPrimary={txtPrim}
            textSecondary={txtSec}
          />
        </FadeSlide>

        {/* Sleep log — early distress signal */}
        <FadeSlide delay={120}>
          <SleepLogCard
            isDarkMode={isDarkMode}
            cardBg={cardBg}
            borderColor={bord}
            textPrimary={txtPrim}
            textSecondary={txtSec}
          />
        </FadeSlide>

        {/* Insight banners */}
        {(wellnessLoading || showTherapistPrompt || showKeepItUpPrompt) && (
          <FadeSlide delay={140}>
            <View style={S.section}>
              {wellnessLoading && (
                <View style={[S.loadRow, { backgroundColor: cardBg, borderColor: bord }]}>
                  <ActivityIndicator size="small" color={P.forest} />
                  <Text style={[S.loadText, { color: txtSec }]}>Checking your patterns…</Text>
                </View>
              )}
              {!wellnessLoading && showTherapistPrompt && (
                <InsightBanner
                  accent={P.terra} bgTint={P.terraA08}
                  icon={<MessageCircle size={20} color={P.terra} strokeWidth={2} />}
                  title="Consider talking to someone"
                  body="Your recent mood patterns suggest a therapist chat may help."
                  onPress={() => router.push('/(tabs)/therapists')}
                />
              )}
              {!wellnessLoading && showKeepItUpPrompt && (
                <InsightBanner
                  accent={P.success} bgTint={P.successA08}
                  icon={<TrendingUp size={20} color={P.success} strokeWidth={2} />}
                  title="You're on a great streak!"
                  body="Keep the momentum — explore resources to sustain it."
                  onPress={() => router.push('/(tabs)/resources')}
                />
              )}
            </View>
          </FadeSlide>
        )}

        {/* Quick actions */}
        <FadeSlide delay={190}>
          <View style={S.section}>
            <SectionHead title="Quick Actions" />
            <View style={S.actionRow}>
              {/* Forest tile — clean green gradient, white text */}
              <ActionTile
                gradColors={[P.forest, P.forestLite]}
                icon={<PenLine size={24} color={P.white} strokeWidth={2} />}
                iconBg="rgba(255,255,255,0.20)"
                label="New Entry"
                sub="Write in journal"
                labelColor={P.white}
                subColor="rgba(255,255,255,0.65)"
                shadowColor={P.forest}
                onPress={() => router.push('/journal/new')}
              />
              {/* Sand tile — warm sand gradient, terra icon, charcoal text */}
              <ActionTile
                gradColors={[sandBg, sandBg2]}
                icon={<BookMarked size={24} color={P.terra} strokeWidth={2} />}
                iconBg={P.terraA15}
                label="Resources"
                sub="Learn & grow"
                labelColor={txtPrim}
                subColor={txtSec}
                shadowColor={P.terra}
                onPress={() => router.push('/resources')}
              />
            </View>
          </View>
        </FadeSlide>

        {/* Therapists */}
        <FadeSlide delay={240}>
          <View style={S.section}>
            <SectionHead title="Talk to Someone" sub="Licensed professionals" onSeeAll={() => router.push('/(tabs)/therapists')} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={S.hList}>
              {featuredTherapists.map((t, i) => <TherapistCard key={t.id} therapist={t} compact index={i} />)}
            </ScrollView>
          </View>
        </FadeSlide>

        {/* Resources */}
        <FadeSlide delay={290}>
          <View style={S.section}>
            <SectionHead title="Wellness Resources" sub="Articles, videos & exercises" onSeeAll={() => router.push('/(tabs)/resources')} />
            {featuredResources.map((r: any, i: number) => (
              <ResourceCard key={r.id} resource={r} index={i} compact />
            ))}
          </View>
        </FadeSlide>

        {/* Crisis card */}
        <FadeSlide delay={340}>
          <View style={S.section}>
            <TouchableOpacity
              activeOpacity={0.92}
              onPress={() => router.push('/crisis')}
              style={[S.crisis, { borderColor: P.dangerA35, backgroundColor: P.dangerA08 }]}
            >
              <LinearGradient
                colors={[P.danger + '14', P.danger + '04']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />
              <View style={S.crisisTop}>
                <View style={[S.crisisRing, { borderColor: P.dangerA35 }]}>
                  <View style={[S.crisisFill, { backgroundColor: P.danger }]}>
                    <Phone size={18} color={P.white} strokeWidth={2.5} />
                  </View>
                </View>
                <View style={S.crisisTxt}>
                  <Text style={[S.crisisTitle, { color: txtPrim }]}>Need immediate help?</Text>
                  <Text style={[S.crisisSub, { color: txtSec }]}>
                    Ghana & Nigeria helplines — tap to call support
                  </Text>
                </View>
              </View>
              <View style={[S.crisisRule, { backgroundColor: P.dangerA22 }]} />
              <EmergencyButton label="Open crisis support" />
            </TouchableOpacity>
          </View>
        </FadeSlide>

      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  root:  { flex: 1 },
  scroll:{ paddingHorizontal: 18, paddingTop: 10 },

  // Hero
  hero:    { borderRadius: 26, overflow: 'hidden', padding: 24, marginBottom: 14,
             shadowColor: P.forest, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.28, shadowRadius: 22, elevation: 10 },
  deco1:   { position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(255,255,255,0.06)', top: -50, right: -35 },
  deco2:   { position: 'absolute', width: 90,  height: 90,  borderRadius: 45, backgroundColor: 'rgba(255,255,255,0.05)', bottom: -25, left: 18 },
  deco3:   { position: 'absolute', width: 60,  height: 60,  borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.04)', top: 30,   right: 60 },
  decoTerra:{ position: 'absolute', width: 100, height: 100, borderRadius: 50, bottom: -30, left: -20 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  heroTime:{ fontSize: 12, color: 'rgba(255,255,255,0.70)', fontWeight: '600', letterSpacing: 0.2, marginBottom: 3 },
  heroName:{ fontSize: 30, fontWeight: '800', color: P.white, letterSpacing: -0.4, fontFamily: 'serif' },
  heroDate:{ backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 11, paddingHorizontal: 13, paddingVertical: 7, borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)' },
  heroDateTxt: { color: P.white, fontSize: 12, fontWeight: '700' },
  heroRule:{ height: 1, backgroundColor: 'rgba(255,255,255,0.18)', marginBottom: 12 },
  heroTagline: { fontSize: 13, color: 'rgba(255,255,255,0.68)', fontStyle: 'italic', lineHeight: 20 },

  // Card
  card:    { borderRadius: 22, borderWidth: 0.5, padding: 18, marginBottom: 14,
             shadowColor: 'rgba(30,77,58,0.08)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 12, elevation: 3 },
  cardHead:{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  cardTitle: { fontSize: 15, fontWeight: '800', letterSpacing: -0.2, fontFamily: 'serif' },

  // Pill
  pill:    { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  pillText:{ fontSize: 10, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },

  // Section
  section: { marginBottom: 26 },
  secHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  secLeft: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  secDot:  { width: 3, height: 24, borderRadius: 2 },
  secTitle:{ fontSize: 16, fontWeight: '800', color: P.charcoal, letterSpacing: -0.3, fontFamily: 'serif' },
  secSub:  { fontSize: 11, color: P.mid, marginTop: 1 },
  seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 5, paddingHorizontal: 10, backgroundColor: P.forestA12, borderRadius: 14 },
  seeAllText:{ fontSize: 12, fontWeight: '700', color: P.forest },

  // Insight
  insight:     { flexDirection: 'row', alignItems: 'center', borderLeftWidth: 3,
                 borderTopLeftRadius: 0, borderBottomLeftRadius: 0, borderRadius: 14,
                 padding: 14, gap: 12, marginBottom: 9 },
  insightIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  insightBody: { flex: 1 },
  insightTitle:{ fontSize: 13, fontWeight: '800', color: P.charcoal, marginBottom: 3 },
  insightText: { fontSize: 11, color: P.mid, lineHeight: 16 },
  insightArrow:{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },

  // Actions
  actionRow:     { flexDirection: 'row', gap: 12 },
  actionTile:    { flex: 1, borderRadius: 20, overflow: 'hidden',
                   shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.16, shadowRadius: 14, elevation: 5 },
  actionGrad:    { padding: 18, minHeight: 130, justifyContent: 'space-between' },
  actionIconWrap:{ width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  actionLabel:   { fontSize: 15, fontWeight: '800', letterSpacing: -0.3, fontFamily: 'serif' },
  actionSub:     { fontSize: 11, fontWeight: '500', marginTop: 2 },

  // Horizontal list
  hList: { paddingRight: 18, gap: 4 },

  // Loading
  loadRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 14, borderRadius: 14, borderWidth: 0.5, marginBottom: 8 },
  loadText:{ fontSize: 13 },

  // Crisis
  crisis:     { borderRadius: 22, overflow: 'hidden', borderWidth: 1.5, padding: 18,
                shadowColor: P.danger, shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.10, shadowRadius: 14, elevation: 4 },
  crisisTop:  { flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 14 },
  crisisRing: { width: 52, height: 52, borderRadius: 26, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  crisisFill: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  crisisTxt:  { flex: 1 },
  crisisTitle:{ fontSize: 15, fontWeight: '800', letterSpacing: -0.3, marginBottom: 2, fontFamily: 'serif' },
  crisisSub:  { fontSize: 11, lineHeight: 16 },
  crisisRule: { height: 1, marginBottom: 14 },
});