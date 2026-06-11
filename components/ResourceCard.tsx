import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  BookOpen,
  Video,
  Headphones,
  Dumbbell,
  Clock,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react-native';
import type { Resource } from '@/types';
import { useTheme } from '@/store/theme-store';
import { useResourceStore } from '@/store/resource-store';

interface ResourceCardProps {
  resource: Resource;
  index?: number;
  /** Smaller card for home screen lists */
  compact?: boolean;
  /** Large hero-style card (first item on Resources tab) */
  featured?: boolean;
}

const P = {
  forest: '#1A4A34',
  forestLite: '#3E8B6A',
  terra: '#B85C38',
  gold: '#C08B3A',
  white: '#FFFFFF',
};

const TYPE_CONFIG = {
  article: { label: 'Article', Icon: BookOpen, accent: P.forest },
  video: { label: 'Video', Icon: Video, accent: P.terra },
  audio: { label: 'Audio', Icon: Headphones, accent: '#5B4E9E' },
  exercise: { label: 'Exercise', Icon: Dumbbell, accent: P.gold },
} as const;

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: '#2A7A50',
  intermediate: P.gold,
  advanced: P.terra,
};

const FALLBACK_IMAGES: Record<string, string> = {
  article: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800',
  video: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800',
  audio: 'https://images.unsplash.com/photo-1478737277463-b144cca257db?w=800',
  exercise: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800',
};

function getReadLabel(resource: Resource): string {
  if (resource.duration) return resource.duration;
  if (resource.readTime) return `${resource.readTime} min read`;
  return '5 min read';
}

export function ResourceCard({
  resource,
  compact = false,
  featured = false,
}: ResourceCardProps) {
  const router = useRouter();
  const { colors, isDarkMode } = useTheme();
  const isCompleted = useResourceStore((s) => s.isCompleted(resource.id));

  const typeKey = resource.type in TYPE_CONFIG ? resource.type : 'article';
  const { label: typeLabel, Icon: TypeIcon, accent } = TYPE_CONFIG[typeKey];
  const imageUri = resource.imageUrl ?? FALLBACK_IMAGES[typeKey];
  const difficultyColor = resource.difficulty
    ? DIFFICULTY_COLORS[resource.difficulty] ?? P.forest
    : P.forest;

  const cardBg = isDarkMode ? '#182317' : P.white;
  const borderColor = isDarkMode ? 'rgba(62,139,106,0.22)' : 'rgba(26,74,52,0.1)';
  const imageHeight = featured ? 200 : compact ? 88 : 160;

  if (compact) {
    return (
      <TouchableOpacity
        onPress={() => router.push(`/resource/${resource.id}` as never)}
        activeOpacity={0.9}
        style={[styles.compactCard, { backgroundColor: cardBg, borderColor }]}
      >
        <Image source={{ uri: imageUri }} style={styles.compactImage} />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.55)']}
          style={styles.compactImageGrad}
        />
        <View style={styles.compactBody}>
          <Text style={[styles.compactTitle, { color: colors.text.primary }]} numberOfLines={2}>
            {resource.title}
          </Text>
          <Text style={[styles.compactMeta, { color: colors.text.muted }]}>
            {getReadLabel(resource)}
          </Text>
        </View>
        <ChevronRight size={16} color={colors.text.muted} style={styles.compactChevron} />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={() => router.push(`/resource/${resource.id}` as never)}
      activeOpacity={0.92}
      style={[
        styles.card,
        featured && styles.cardFeatured,
        {
          backgroundColor: cardBg,
          borderColor,
          shadowColor: isDarkMode ? '#000' : P.forest,
        },
      ]}
    >
      <View style={[styles.imageWrap, { height: imageHeight }]}>
        <Image source={{ uri: imageUri }} style={styles.coverImage} resizeMode="cover" />
        <LinearGradient
          colors={['transparent', 'rgba(10,30,22,0.75)']}
          style={StyleSheet.absoluteFillObject}
        />
        <LinearGradient
          colors={[accent + '99', 'transparent']}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={[StyleSheet.absoluteFillObject, { opacity: 0.35 }]}
        />

        <View style={styles.imageTopRow}>
          <View style={[styles.typeBadge, { backgroundColor: accent }]}>
            <TypeIcon size={12} color={P.white} strokeWidth={2.5} />
            <Text style={styles.typeBadgeText}>{typeLabel}</Text>
          </View>
          {isCompleted ? (
            <View style={styles.doneBadge}>
              <CheckCircle2 size={14} color={P.white} strokeWidth={2.5} />
              <Text style={styles.doneBadgeText}>Done</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.imageBottom}>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryPillText} numberOfLines={1}>
              {resource.category}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.content}>
        <Text
          style={[
            styles.title,
            featured && styles.titleFeatured,
            { color: colors.text.primary },
          ]}
          numberOfLines={featured ? 3 : 2}
        >
          {resource.title}
        </Text>

        <Text
          style={[styles.description, { color: colors.text.secondary }]}
          numberOfLines={featured ? 3 : 2}
        >
          {resource.description}
        </Text>

        <View style={styles.footer}>
          <View style={styles.footerLeft}>
            {resource.difficulty ? (
              <View
                style={[
                  styles.difficultyChip,
                  { backgroundColor: difficultyColor + '18', borderColor: difficultyColor + '44' },
                ]}
              >
                <Text style={[styles.difficultyText, { color: difficultyColor }]}>
                  {resource.difficulty}
                </Text>
              </View>
            ) : null}
            <View style={[styles.timeChip, { backgroundColor: colors.primary + '12' }]}>
              <Clock size={12} color={colors.primary} strokeWidth={2} />
              <Text style={[styles.timeText, { color: colors.primary }]}>
                {getReadLabel(resource)}
              </Text>
            </View>
          </View>

          <View style={[styles.readBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.readBtnText}>Read</Text>
            <ChevronRight size={14} color={P.white} strokeWidth={2.5} />
          </View>
        </View>

        {resource.source || resource.author ? (
          <Text style={[styles.sourceLine, { color: colors.text.muted }]} numberOfLines={1}>
            {resource.author ? `By ${resource.author}` : resource.source}
          </Text>
        ) : null}

        {resource.tags && resource.tags.length > 0 ? (
          <View style={styles.tagsRow}>
            {resource.tags.slice(0, 3).map((tag) => (
              <View
                key={tag}
                style={[styles.tag, { backgroundColor: isDarkMode ? P.forest + '22' : P.forest + '0F' }]}
              >
                <Text style={[styles.tagText, { color: isDarkMode ? '#8FBFA8' : P.forest }]}>
                  #{tag}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 4,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.1,
        shadowRadius: 16,
      },
      android: { elevation: 4 },
    }),
  },
  cardFeatured: {
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.14,
        shadowRadius: 22,
      },
      android: { elevation: 6 },
    }),
  },
  imageWrap: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#1A2B23',
  },
  coverImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  imageTopRow: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 100,
  },
  typeBadgeText: {
    color: P.white,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  doneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(42,122,80,0.92)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 100,
  },
  doneBadgeText: {
    color: P.white,
    fontSize: 11,
    fontWeight: '700',
  },
  imageBottom: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
  },
  categoryPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 4,
    maxWidth: '90%',
  },
  categoryPillText: {
    color: P.white,
    fontSize: 11,
    fontWeight: '600',
  },
  content: {
    padding: 16,
    paddingTop: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.3,
    lineHeight: 23,
    marginBottom: 6,
  },
  titleFeatured: {
    fontSize: 20,
    lineHeight: 26,
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 14,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  footerLeft: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
  },
  difficultyChip: {
    borderRadius: 100,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  timeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  readBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
  },
  readBtnText: {
    color: P.white,
    fontSize: 13,
    fontWeight: '700',
  },
  sourceLine: {
    fontSize: 11,
    marginTop: 10,
    fontStyle: 'italic',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  tag: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '600',
  },

  compactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 10,
    minHeight: 88,
  },
  compactImage: {
    width: 88,
    height: 88,
  },
  compactImageGrad: {
    position: 'absolute',
    left: 0,
    width: 88,
    height: 88,
  },
  compactBody: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
    marginBottom: 4,
  },
  compactMeta: {
    fontSize: 11,
    fontWeight: '500',
  },
  compactChevron: {
    marginRight: 12,
  },
});
