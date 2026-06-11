import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Star, MessageCircle, ChevronRight, Clock } from 'lucide-react-native';
import type { Therapist } from '@/types';
import { useTheme } from '@/store/theme-store';

interface TherapistCardProps {
  therapist: Therapist;
  compact?: boolean;
  index?: number;
}

const P = {
  forest: '#1A4A34',
  forestLite: '#3E8B6A',
  terra: '#B85C38',
  gold: '#C08B3A',
  white: '#FFFFFF',
};

const AVATAR_GRADIENTS: [string, string][] = [
  [P.forest, P.forestLite],
  ['#2D5A4A', '#4A8B72'],
  ['#3D4A6B', '#5B7BA8'],
  ['#5A3D4A', '#8B5A72'],
  ['#4A3D2D', '#8B725A'],
  ['#2D4A5A', '#5A8B9B'],
];

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function TherapistCard({ therapist, compact = false, index = 0 }: TherapistCardProps) {
  const router = useRouter();
  const { colors, isDarkMode } = useTheme();
  const initials = getInitials(therapist.name);
  const grad = AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];
  const bioSnippet = therapist.bio ?? therapist.specialization;
  const cardBg = isDarkMode ? '#182317' : P.white;
  const borderColor = isDarkMode ? 'rgba(62,139,106,0.22)' : 'rgba(26,74,52,0.1)';

  const openProfile = () => router.push(`/therapist/${therapist.id}` as never);

  if (compact) {
    return (
      <TouchableOpacity
        onPress={openProfile}
        activeOpacity={0.9}
        style={[styles.compactCard, { backgroundColor: cardBg, borderColor }]}
      >
        <LinearGradient colors={grad} style={styles.compactAvatarRing}>
          <View style={[styles.compactAvatarInner, { backgroundColor: isDarkMode ? '#111B15' : P.white }]}>
            <Text style={[styles.compactInitials, { color: colors.primary }]}>{initials}</Text>
          </View>
        </LinearGradient>
        <Text style={[styles.compactName, { color: colors.text.primary }]} numberOfLines={1}>
          {therapist.name}
        </Text>
        <Text style={[styles.compactSpec, { color: colors.text.secondary }]} numberOfLines={2}>
          {therapist.specialization}
        </Text>
        <View style={styles.compactRating}>
          <Star size={11} color={P.gold} fill={P.gold} />
          <Text style={[styles.compactRatingText, { color: colors.text.muted }]}>
            {therapist.rating}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={openProfile}
      activeOpacity={0.92}
      style={[
        styles.card,
        {
          backgroundColor: cardBg,
          borderColor,
          shadowColor: isDarkMode ? '#000' : P.forest,
        },
      ]}
    >
      <LinearGradient
        colors={isDarkMode ? [P.forest + '55', 'transparent'] : [P.forest + '12', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.topAccent}
      />

      <View style={styles.cardBody}>
        <View style={styles.headerRow}>
          <LinearGradient colors={grad} style={styles.avatarRing}>
            <View style={[styles.avatarInner, { backgroundColor: isDarkMode ? '#111B15' : P.white }]}>
              <Text style={[styles.initials, { color: colors.primary }]}>{initials}</Text>
            </View>
          </LinearGradient>

          <View style={styles.headerText}>
            <Text style={[styles.name, { color: colors.text.primary }]} numberOfLines={1}>
              {therapist.name}
            </Text>
            <Text style={[styles.specialization, { color: colors.primary }]} numberOfLines={1}>
              {therapist.specialization}
            </Text>
            <View style={styles.metaRow}>
              <View style={[styles.ratingPill, { backgroundColor: P.gold + '18' }]}>
                <Star size={12} color={P.gold} fill={P.gold} />
                <Text style={[styles.ratingText, { color: isDarkMode ? P.gold : '#8B6914' }]}>
                  {therapist.rating}
                </Text>
              </View>
              <Text style={[styles.experience, { color: colors.text.muted }]}>
                {therapist.experience} experience
              </Text>
            </View>
          </View>

          <View style={[styles.chevronWrap, { backgroundColor: colors.primary + '12' }]}>
            <ChevronRight size={18} color={colors.primary} strokeWidth={2.5} />
          </View>
        </View>

        <Text style={[styles.bio, { color: colors.text.secondary }]} numberOfLines={2}>
          {bioSnippet}
        </Text>

        {therapist.specialties && therapist.specialties.length > 0 ? (
          <View style={styles.tagsRow}>
            {therapist.specialties.slice(0, 3).map((tag) => (
              <View
                key={tag}
                style={[
                  styles.tag,
                  {
                    backgroundColor: isDarkMode ? P.forest + '28' : P.forest + '0D',
                    borderColor: isDarkMode ? P.forest + '44' : P.forest + '1A',
                  },
                ]}
              >
                <Text style={[styles.tagText, { color: isDarkMode ? '#9FC4AD' : P.forest }]}>
                  {tag}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        <View style={[styles.footer, { borderTopColor: borderColor }]}>
          <View style={styles.availRow}>
            <Clock size={13} color={colors.primary} strokeWidth={2} />
            <Text style={[styles.availText, { color: colors.text.muted }]}>
              {therapist.availability?.[0] ?? 'Available'} · 24/7
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push(`/chat/${therapist.id}` as never)}
            style={[styles.chatBtn, { backgroundColor: colors.primary }]}
            activeOpacity={0.88}
          >
            <MessageCircle size={14} color={P.white} strokeWidth={2.5} />
            <Text style={styles.chatBtnText}>Chat</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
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
  topAccent: {
    height: 4,
    width: '100%',
  },
  cardBody: {
    padding: 16,
    paddingTop: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  avatarRing: {
    width: 58,
    height: 58,
    borderRadius: 18,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInner: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  headerText: {
    flex: 1,
    paddingTop: 2,
  },
  name: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 3,
  },
  specialization: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 100,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
  },
  experience: {
    fontSize: 11,
    fontWeight: '500',
  },
  chevronWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  bio: {
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 12,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
  },
  tag: {
    borderRadius: 100,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
  },
  availRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  availText: {
    fontSize: 11,
    fontWeight: '500',
  },
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
  },
  chatBtnText: {
    color: P.white,
    fontSize: 13,
    fontWeight: '700',
  },

  compactCard: {
    width: 168,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    marginRight: 12,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
      },
      android: { elevation: 3 },
    }),
  },
  compactAvatarRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    padding: 2,
    marginBottom: 10,
  },
  compactAvatarInner: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactInitials: {
    fontSize: 17,
    fontWeight: '800',
  },
  compactName: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
    width: '100%',
  },
  compactSpec: {
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
    marginBottom: 8,
    minHeight: 32,
  },
  compactRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  compactRatingText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
