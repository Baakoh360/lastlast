import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useMoodStore } from '@/store/mood-store';
import { useTheme } from '@/store/theme-store';
import type { MoodType } from '@/types';

const GAP = 10;
const COLS = 4;

const MOODS: {
  mood: MoodType;
  emoji: string;
  label: string;
  colors: [string, string];
  ring: string;
}[] = [
  { mood: 'happy', emoji: '😊', label: 'Happy', colors: ['#E8C547', '#2A7A50'], ring: '#E8C547' },
  { mood: 'calm', emoji: '😌', label: 'Calm', colors: ['#6BB8A8', '#2D6B52'], ring: '#6BB8A8' },
  { mood: 'excited', emoji: '🤩', label: 'Excited', colors: ['#F0A84A', '#D4724E'], ring: '#F0A84A' },
  { mood: 'tired', emoji: '😴', label: 'Tired', colors: ['#9B8EC4', '#5A6B8A'], ring: '#9B8EC4' },
  { mood: 'anxious', emoji: '😰', label: 'Anxious', colors: ['#E8BA6A', '#B85C38'], ring: '#E8BA6A' },
  { mood: 'sad', emoji: '😢', label: 'Sad', colors: ['#6B9FD4', '#3D5A7A'], ring: '#6B9FD4' },
  { mood: 'stressed', emoji: '😫', label: 'Stressed', colors: ['#D4724E', '#8B3A28'], ring: '#D4724E' },
  { mood: 'angry', emoji: '😠', label: 'Angry', colors: ['#E85C5C', '#9B2A2A'], ring: '#E85C5C' },
];

const GRID_ROWS: MoodType[][] = [
  ['happy', 'calm', 'excited', 'tired'],
  ['anxious', 'sad', 'stressed', 'angry'],
];

const MOOD_MAP = Object.fromEntries(MOODS.map((m) => [m.mood, m])) as Record<
  MoodType,
  (typeof MOODS)[number]
>;

interface MoodSelectorProps {
  onSelect?: () => void;
  compact?: boolean;
  variant?: 'default' | 'compact' | 'grid';
}

function MoodTile({
  item,
  active,
  onPress,
  isDarkMode,
  width,
  showLabel,
}: {
  item: (typeof MOODS)[number];
  active: boolean;
  onPress: () => void;
  isDarkMode: boolean;
  width: number;
  showLabel: boolean;
}) {
  const scale = React.useRef(new Animated.Value(1)).current;
  const height = showLabel ? width + 20 : width;

  const pressIn = () => {
    Animated.spring(scale, { toValue: 0.94, useNativeDriver: true, speed: 50, bounciness: 4 }).start();
  };
  const pressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  };

  const idleBg = isDarkMode ? '#1F3328' : '#F5F0E8';
  const idleBorder = isDarkMode ? 'rgba(62,138,106,0.22)' : 'rgba(30,77,58,0.12)';

  const tileStyle = [styles.tile, { width, height, borderRadius: width * 0.22 }];

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={pressIn}
      onPressOut={pressOut}
      activeOpacity={1}
      style={{ width }}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        {active ? (
          <LinearGradient
            colors={item.colors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[...tileStyle, styles.tileActive, { shadowColor: item.ring }]}
          >
            <Text style={styles.emojiActive}>{item.emoji}</Text>
            {showLabel ? (
              <Text style={styles.labelActive} numberOfLines={1}>
                {item.label}
              </Text>
            ) : null}
          </LinearGradient>
        ) : (
          <View style={[...tileStyle, { backgroundColor: idleBg, borderColor: idleBorder }]}>
            <Text style={styles.emoji}>{item.emoji}</Text>
            {showLabel ? (
              <Text style={[styles.label, { color: isDarkMode ? '#8AA89C' : '#6B8279' }]} numberOfLines={1}>
                {item.label}
              </Text>
            ) : null}
          </View>
        )}
        {active ? (
          <View style={[styles.activeDot, { backgroundColor: item.ring }]} />
        ) : null}
      </Animated.View>
    </TouchableOpacity>
  );
}

function MoodGrid({
  selected,
  onSelectMood,
  isDarkMode,
  showLabel,
}: {
  selected: MoodType | null;
  onSelectMood: (mood: MoodType) => void;
  isDarkMode: boolean;
  showLabel: boolean;
}) {
  const [containerW, setContainerW] = React.useState(0);
  const tileW =
    containerW > 0 ? Math.floor((containerW - GAP * (COLS - 1)) / COLS) : 0;

  return (
    <View
      onLayout={(e) => setContainerW(e.nativeEvent.layout.width)}
      style={styles.gridRoot}
    >
      {GRID_ROWS.map((rowMoods, rowIndex) => (
        <View
          key={rowIndex}
          style={[styles.gridBlock, rowIndex === GRID_ROWS.length - 1 && styles.gridBlockLast]}
        >
          <View style={[styles.gridRow, tileW > 0 && { gap: GAP }]}>
            {rowMoods.map((moodKey) => {
              const item = MOOD_MAP[moodKey];
              if (!item || tileW <= 0) {
                return <View key={moodKey} style={{ width: tileW || '23%' }} />;
              }
              return (
                <MoodTile
                  key={item.mood}
                  item={item}
                  active={selected === item.mood}
                  onPress={() => onSelectMood(item.mood)}
                  isDarkMode={isDarkMode}
                  width={tileW}
                  showLabel={showLabel}
                />
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

export function MoodSelector({ onSelect, compact = false, variant }: MoodSelectorProps) {
  const resolvedVariant = variant ?? (compact ? 'compact' : 'default');
  const { isDarkMode } = useTheme();
  const entries = useMoodStore((s) => s.entries);
  const toggleTodayMood = useMoodStore((s) => s.toggleTodayMood);

  const todayMood = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const hit = entries.find((e) => {
      const raw = (e as { date?: string }).date ?? e.timestamp;
      return raw && String(raw).slice(0, 10) === today;
    });
    return hit?.mood ?? null;
  }, [entries]);

  const handleSelect = useCallback(
    async (mood: MoodType) => {
      await toggleTodayMood(mood);
      onSelect?.();
    },
    [toggleTodayMood, onSelect]
  );

  const isGrid = resolvedVariant === 'grid';
  const isCompact = resolvedVariant === 'compact';

  return (
    <MoodGrid
      selected={todayMood}
      onSelectMood={handleSelect}
      isDarkMode={isDarkMode}
      showLabel={isGrid || !isCompact}
    />
  );
}

const styles = StyleSheet.create({
  gridRoot: {
    width: '100%',
  },
  gridBlock: {
    marginBottom: GAP + 4,
  },
  gridBlockLast: {
    marginBottom: 0,
  },
  gridRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
  },
  tile: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  tileActive: {
    borderWidth: 0,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.28,
        shadowRadius: 8,
      },
      android: { elevation: 6 },
    }),
  },
  emoji: {
    fontSize: 24,
    lineHeight: 30,
  },
  emojiActive: {
    fontSize: 26,
    lineHeight: 32,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
    letterSpacing: 0.15,
  },
  labelActive: {
    fontSize: 10,
    fontWeight: '800',
    marginTop: 2,
    color: 'rgba(255,255,255,0.95)',
    letterSpacing: 0.2,
  },
  activeDot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#fff',
  },
});
