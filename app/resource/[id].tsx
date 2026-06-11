import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Linking,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ExternalLink,
  BookOpen,
  Clock,
  ChevronLeft,
  CheckCircle2,
} from 'lucide-react-native';
import { Button } from '@/components/Button';
import { useTheme } from '@/store/theme-store';
import { resourcesPool } from '@/data/resources-pool';
import { useResourceStore } from '@/store/resource-store';

const P = {
  forest: '#1A4A34',
  white: '#FFFFFF',
};

export default function ResourceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDarkMode } = useTheme();
  const markCompleted = useResourceStore((s) => s.markCompleted);
  const isCompleted = useResourceStore((s) => s.isCompleted(id ?? ''));
  const resource = resourcesPool.find((r) => r.id === id);

  if (!resource) {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
        <View style={styles.center}>
          <Text style={{ color: colors.text.secondary }}>Resource not found.</Text>
          <Button title="Go back" onPress={() => router.back()} style={{ marginTop: 16 }} />
        </View>
      </SafeAreaView>
    );
  }

  const imageUri =
    resource.imageUrl ??
    'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=1200';

  const paragraphs = (resource.content ?? resource.description)
    .split('\n\n')
    .filter(Boolean);

  const readLabel =
    resource.duration ?? (resource.readTime ? `${resource.readTime} min read` : '5 min read');

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View style={styles.hero}>
          <Image source={{ uri: imageUri }} style={styles.heroImage} resizeMode="cover" />
          <LinearGradient
            colors={['rgba(10,30,22,0.15)', 'rgba(10,30,22,0.92)']}
            style={StyleSheet.absoluteFillObject}
          />
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.backFab, { top: insets.top + 8 }]}
            activeOpacity={0.85}
          >
            <ChevronLeft size={22} color={P.white} strokeWidth={2.5} />
          </TouchableOpacity>

          {isCompleted ? (
            <View style={[styles.doneRibbon, { top: insets.top + 8 }]}>
              <CheckCircle2 size={14} color={P.white} />
              <Text style={styles.doneRibbonText}>Completed</Text>
            </View>
          ) : null}

          <View style={styles.heroContent}>
            <View style={styles.heroBadge}>
              <BookOpen size={12} color={P.white} strokeWidth={2} />
              <Text style={styles.heroBadgeText}>{resource.category}</Text>
            </View>
            <Text style={styles.heroTitle}>{resource.title}</Text>
            <View style={styles.heroMeta}>
              <Clock size={14} color="rgba(255,255,255,0.85)" />
              <Text style={styles.heroMetaText}>{readLabel}</Text>
              {resource.difficulty ? (
                <>
                  <Text style={styles.heroDot}>·</Text>
                  <Text style={styles.heroMetaText}>{resource.difficulty}</Text>
                </>
              ) : null}
            </View>
            {resource.author ? (
              <Text style={styles.heroAuthor}>By {resource.author}</Text>
            ) : null}
          </View>
        </View>

        <View style={[styles.article, { backgroundColor: colors.background }]}>
          {resource.source ? (
            <View style={[styles.sourceCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sourceLabel, { color: colors.text.muted }]}>Source</Text>
              <Text style={[styles.sourceName, { color: colors.text.primary }]}>{resource.source}</Text>
            </View>
          ) : null}

          <Text style={[styles.lead, { color: colors.text.secondary }]}>{resource.description}</Text>

          {paragraphs.map((block, i) => {
            const isHeading = block.startsWith('**') && block.endsWith('**');
            const text = isHeading ? block.slice(2, -2) : block.replace(/\*\*/g, '');

            if (isHeading) {
              return (
                <View key={i} style={styles.headingWrap}>
                  <View style={[styles.headingBar, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.heading, { color: colors.text.primary }]}>{text}</Text>
                </View>
              );
            }

            return (
              <Text key={i} style={[styles.paragraph, { color: colors.text.secondary }]}>
                {text}
              </Text>
            );
          })}

          {resource.sourceUrl ? (
            <TouchableOpacity
              style={[styles.linkBtn, { borderColor: colors.primary, backgroundColor: colors.primary + '0C' }]}
              onPress={() => Linking.openURL(resource.sourceUrl!)}
              activeOpacity={0.88}
            >
              <ExternalLink size={18} color={colors.primary} />
              <Text style={[styles.linkText, { color: colors.primary }]}>
                Read full article at source
              </Text>
            </TouchableOpacity>
          ) : null}

          <Button
            title={isCompleted ? 'Marked as completed' : 'Mark as completed'}
            variant={isCompleted ? 'secondary' : 'primary'}
            onPress={() => {
              markCompleted(resource.id);
              if (!isCompleted) router.back();
            }}
            style={{ marginTop: 28 }}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  hero: {
    height: 340,
    position: 'relative',
    backgroundColor: P.forest,
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  backFab: {
    position: 'absolute',
    left: 16,
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  doneRibbon: {
    position: 'absolute',
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(42,122,80,0.9)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 100,
    zIndex: 10,
  },
  doneRibbonText: {
    color: P.white,
    fontSize: 12,
    fontWeight: '700',
  },
  heroContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 22,
    paddingBottom: 28,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 12,
  },
  heroBadgeText: {
    color: P.white,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  heroTitle: {
    color: P.white,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
    lineHeight: 32,
    marginBottom: 10,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  heroMetaText: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  heroDot: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 13,
  },
  heroAuthor: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 4,
  },
  article: {
    marginTop: -20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
      android: { elevation: 8 },
    }),
  },
  sourceCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 18,
  },
  sourceLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  sourceName: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  lead: {
    fontSize: 16,
    lineHeight: 26,
    fontWeight: '500',
    marginBottom: 20,
  },
  headingWrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 22,
    marginBottom: 8,
  },
  headingBar: {
    width: 4,
    borderRadius: 2,
    marginTop: 4,
    height: 22,
  },
  heading: {
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.2,
    lineHeight: 26,
  },
  paragraph: {
    fontSize: 16,
    lineHeight: 27,
    marginBottom: 14,
  },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    marginTop: 20,
  },
  linkText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
