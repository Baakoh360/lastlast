import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Star,
  MessageCircle,
  Clock,
  ChevronLeft,
  Shield,
  Award,
  Users,
} from 'lucide-react-native';
import { useTheme } from '@/store/theme-store';
import { therapists } from '@/mocks/therapists';

const P = {
  forest: '#1A4A34',
  forestMid: '#2D6B52',
  forestLite: '#3E8B6A',
  terra: '#B85C38',
  gold: '#C08B3A',
  goldLight: '#E8BA6A',
  cream: '#FAF7F0',
  white: '#FFFFFF',
};

const HERO_GRADIENTS: [string, string, string][] = [
  [P.forest, P.forestMid, '#0E2A1C'],
  ['#2D4A5A', '#3D6B7A', '#1A2830'],
  ['#4A3D5A', '#6B5A8B', '#2A2235'],
  ['#3D4A34', '#5A6B4A', '#1E2818'],
  ['#5A3D3D', '#8B5A5A', '#2A1818'],
  ['#2D3D5A', '#4A6B8B', '#151E28'],
];

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function StatTile({
  icon,
  label,
  value,
  colors,
  isDarkMode,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>['colors'];
  isDarkMode: boolean;
}) {
  return (
    <View
      style={[
        styles.statTile,
        {
          backgroundColor: isDarkMode ? 'rgba(255,255,255,0.06)' : P.white,
          borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(26,74,52,0.08)',
        },
      ]}
    >
      <View style={[styles.statIcon, { backgroundColor: colors.primary + '14' }]}>{icon}</View>
      <Text style={[styles.statValue, { color: colors.text.primary }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.text.muted }]}>{label}</Text>
    </View>
  );
}

function SectionCard({
  title,
  children,
  colors,
  isDarkMode,
}: {
  title: string;
  children: React.ReactNode;
  colors: ReturnType<typeof useTheme>['colors'];
  isDarkMode: boolean;
}) {
  return (
    <View
      style={[
        styles.sectionCard,
        {
          backgroundColor: isDarkMode ? '#1E2D22' : P.white,
          borderColor: isDarkMode ? 'rgba(62,139,106,0.2)' : 'rgba(26,74,52,0.08)',
        },
      ]}
    >
      <View style={styles.sectionHead}>
        <View style={[styles.sectionDot, { backgroundColor: P.terra }]} />
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

export default function TherapistProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDarkMode } = useTheme();
  const therapist = therapists.find((t) => t.id === id);

  const therapistIndex = useMemo(
    () => therapists.findIndex((t) => t.id === id),
    [id]
  );
  const heroColors = HERO_GRADIENTS[Math.max(0, therapistIndex) % HERO_GRADIENTS.length];

  if (!therapist) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        <TouchableOpacity onPress={() => router.back()} style={styles.notFoundBack}>
          <ChevronLeft size={22} color={colors.primary} />
          <Text style={{ color: colors.primary, fontWeight: '600' }}>Back</Text>
        </TouchableOpacity>
        <View style={styles.center}>
          <Text style={[styles.notFoundTitle, { color: colors.text.primary }]}>Not found</Text>
          <Text style={{ color: colors.text.secondary, textAlign: 'center' }}>
            This profile is unavailable.
          </Text>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.notFoundBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={{ color: P.white, fontWeight: '700' }}>Go back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const initials = getInitials(therapist.name);
  const sheetBg = isDarkMode ? colors.background : P.cream;

  return (
    <View style={[styles.root, { backgroundColor: sheetBg }]}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        {/* Hero */}
        <LinearGradient
          colors={heroColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: insets.top + 12 }]}
        >
          <View style={styles.blob1} />
          <View style={styles.blob2} />

          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backFab}
            activeOpacity={0.85}
          >
            <ChevronLeft size={22} color={P.white} strokeWidth={2.5} />
          </TouchableOpacity>

          <View style={styles.heroCenter}>
            <LinearGradient
              colors={[P.goldLight, P.terra, P.forestLite]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatarRing}
            >
              <View style={[styles.avatarInner, { backgroundColor: heroColors[0] }]}>
                <Text style={styles.avatarInitials}>{initials}</Text>
              </View>
            </LinearGradient>

            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>Available now</Text>
            </View>

            <Text style={styles.heroName}>{therapist.name}</Text>
            <Text style={styles.heroSpec}>{therapist.specialization}</Text>

            <View style={styles.heroRating}>
              <Star size={16} color={P.goldLight} fill={P.goldLight} />
              <Text style={styles.heroRatingText}>
                {therapist.rating} rating
              </Text>
              <Text style={styles.heroDot}>·</Text>
              <Text style={styles.heroRatingText}>{therapist.experience} experience</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Content sheet */}
        <View style={[styles.sheet, { backgroundColor: sheetBg }]}>
          {/* Quick stats */}
          <View style={styles.statsRow}>
            <StatTile
              icon={<Star size={16} color={P.gold} fill={P.gold} />}
              label="Rating"
              value={String(therapist.rating)}
              colors={colors}
              isDarkMode={isDarkMode}
            />
            <StatTile
              icon={<Award size={16} color={colors.primary} strokeWidth={2} />}
              label="Experience"
              value={therapist.experience.replace(' years', 'y')}
              colors={colors}
              isDarkMode={isDarkMode}
            />
            <StatTile
              icon={<Users size={16} color={colors.primary} strokeWidth={2} />}
              label="Focus areas"
              value={String(therapist.specialties.length)}
              colors={colors}
              isDarkMode={isDarkMode}
            />
          </View>

          <SectionCard title="About" colors={colors} isDarkMode={isDarkMode}>
            <Text style={[styles.bio, { color: colors.text.secondary }]}>
              {therapist.bio ??
                'Licensed mental health professional providing confidential, evidence-based support.'}
            </Text>
          </SectionCard>

          <SectionCard title="Specializations" colors={colors} isDarkMode={isDarkMode}>
            <View style={styles.tagsWrap}>
              {therapist.specialties.map((s) => (
                <View
                  key={s}
                  style={[
                    styles.tag,
                    {
                      backgroundColor: isDarkMode ? P.forest + '30' : P.forest + '0D',
                      borderColor: isDarkMode ? P.forest + '50' : P.forest + '1A',
                    },
                  ]}
                >
                  <Text style={[styles.tagText, { color: isDarkMode ? '#A8C9B8' : P.forest }]}>
                    {s}
                  </Text>
                </View>
              ))}
            </View>
          </SectionCard>

          {therapist.availability && therapist.availability.length > 0 ? (
            <SectionCard title="Availability" colors={colors} isDarkMode={isDarkMode}>
              <View style={[styles.availBox, { backgroundColor: colors.primary + '0A' }]}>
                <View style={[styles.availIcon, { backgroundColor: colors.primary + '18' }]}>
                  <Clock size={20} color={colors.primary} strokeWidth={2} />
                </View>
                <View style={styles.availTextBlock}>
                  <Text style={[styles.availTitle, { color: colors.text.primary }]}>
                    Ready to connect
                  </Text>
                  <Text style={[styles.availSub, { color: colors.text.secondary }]}>
                    {therapist.availability.join(' · ')}
                  </Text>
                </View>
              </View>
            </SectionCard>
          ) : null}

          <View
            style={[
              styles.privacyNote,
              {
                backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : P.forest + '08',
                borderColor: isDarkMode ? 'rgba(255,255,255,0.08)' : P.forest + '15',
              },
            ]}
          >
            <Shield size={18} color={colors.primary} strokeWidth={2} />
            <Text style={[styles.privacyText, { color: colors.text.secondary }]}>
              Conversations are anonymous and stored only on this device. This service supports
              wellness and is not emergency care.
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => router.push(`/chat/${therapist.id}` as never)}
            activeOpacity={0.92}
            style={styles.chatCtaWrap}
          >
            <LinearGradient
              colors={[P.forest, P.forestLite]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.chatCtaGrad}
            >
              <MessageCircle size={20} color={P.white} strokeWidth={2.5} />
              <Text style={styles.chatCtaText}>Start confidential chat</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  notFoundBack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 16,
  },
  notFoundTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  notFoundBtn: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },

  hero: {
    paddingBottom: 48,
    paddingHorizontal: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  blob1: {
    position: 'absolute',
    top: -40,
    right: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  blob2: {
    position: 'absolute',
    bottom: 20,
    left: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(192,139,58,0.12)',
  },
  backFab: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  heroCenter: {
    alignItems: 'center',
  },
  avatarRing: {
    width: 108,
    height: 108,
    borderRadius: 36,
    padding: 3,
    marginBottom: 14,
  },
  avatarInner: {
    width: 102,
    height: 102,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  avatarInitials: {
    fontSize: 36,
    fontWeight: '800',
    color: P.white,
    letterSpacing: 1,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(76,175,122,0.25)',
    borderWidth: 1,
    borderColor: 'rgba(76,175,122,0.45)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 100,
    marginBottom: 14,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#6EE7A0',
  },
  liveText: {
    color: '#D4F5E0',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  heroName: {
    fontSize: 26,
    fontWeight: '800',
    color: P.white,
    letterSpacing: -0.4,
    textAlign: 'center',
    marginBottom: 6,
  },
  heroSpec: {
    fontSize: 15,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.88)',
    textAlign: 'center',
    marginBottom: 10,
  },
  heroRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  heroRatingText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontWeight: '600',
  },
  heroDot: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 13,
  },

  sheet: {
    marginTop: -28,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 22,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -6 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
      },
      android: { elevation: 12 },
    }),
  },

  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  statTile: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },

  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginBottom: 14,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionDot: {
    width: 3,
    height: 16,
    borderRadius: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  bio: {
    fontSize: 15,
    lineHeight: 24,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    borderRadius: 100,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  tagText: {
    fontSize: 13,
    fontWeight: '600',
  },
  availBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 14,
    padding: 14,
  },
  availIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  availTextBlock: {
    flex: 1,
  },
  availTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  availSub: {
    fontSize: 13,
    lineHeight: 19,
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
    marginTop: 4,
  },
  privacyText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },
  chatCtaWrap: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: P.forest,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.28,
        shadowRadius: 12,
      },
      android: { elevation: 6 },
    }),
  },
  chatCtaGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  chatCtaText: {
    color: P.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
