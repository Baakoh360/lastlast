import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '@/store/theme-store';
import {
  Smile,
  Frown,
  Meh,
  ThumbsUp,
  ThumbsDown,
  ArrowRight,
  ArrowLeft,
  TrendingUp,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

type MoodOption = 'great' | 'good' | 'okay' | 'bad' | 'awful';

export default function MoodTrackingScreen() {
  const router = useRouter();
  const { colors, isDarkMode } = useTheme();
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const [selectedMood, setSelectedMood] = useState<MoodOption | null>(null);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const moodOptions = [
    {
      mood: 'great' as MoodOption,
      icon: <ThumbsUp size={28} color={colors.card} />,
      label: 'Great',
      color: colors.mood?.great || '#4CAF50',
      description: 'Feeling amazing!'
    },
    {
      mood: 'good' as MoodOption,
      icon: <Smile size={28} color={colors.card} />,
      label: 'Good',
      color: colors.mood?.good || '#8BC34A',
      description: 'Pretty good day'
    },
    {
      mood: 'okay' as MoodOption,
      icon: <Meh size={28} color={colors.card} />,
      label: 'Okay',
      color: colors.mood?.okay || '#FFA500',
      description: 'Just alright'
    },
    {
      mood: 'bad' as MoodOption,
      icon: <Frown size={28} color={colors.card} />,
      label: 'Bad',
      color: colors.mood?.bad || '#FF9800',
      description: 'Not so good'
    },
    {
      mood: 'awful' as MoodOption,
      icon: <ThumbsDown size={28} color={colors.card} />,
      label: 'Awful',
      color: colors.mood?.awful || '#F44336',
      description: 'Really struggling'
    },
  ];

  const handleMoodSelect = (mood: MoodOption) => {
    setSelectedMood(mood);
    
    // Add a small delay for visual feedback
    setTimeout(() => {
      // Auto-advance after selection
      router.push('/(onboarding)/get-started');
    }, 300);
  };

  const handleNext = () => {
    router.push('/(onboarding)/get-started');
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text.secondary} />
        </TouchableOpacity>
        <View style={styles.progressContainer}>
          <View style={[styles.progressDot, { backgroundColor: colors.primary }]} />
          <View style={[styles.progressDot, { backgroundColor: colors.primary }]} />
          <View style={[styles.progressDot, { backgroundColor: colors.primary }]} />
          <View style={[styles.progressDot, { backgroundColor: colors.border }]} />
        </View>
        <View style={styles.placeholder} />
      </View>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.titleContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={[styles.iconBackground, { backgroundColor: `${colors.primary}15` }]}>
            <TrendingUp size={40} color={colors.primary} />
          </View>
          <Text style={[styles.title, { color: colors.text.primary }]}>
            Track Your Mood Daily
          </Text>
          <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
            Understanding your emotions is the first step to better mental health. Try selecting how you're feeling right now.
          </Text>
        </Animated.View>

        <Animated.View
          style={[
            styles.moodContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={[styles.questionText, { color: colors.text.primary }]}>
            How are you feeling today?
          </Text>
          
          <View style={styles.moodGrid}>
            {moodOptions.map((option, index) => {
              const isSelected = selectedMood === option.mood;
              return (
                <TouchableOpacity
                  key={option.mood}
                  style={[
                    styles.moodButton,
                    {
                      backgroundColor: isSelected ? option.color : colors.card,
                      borderColor: isSelected ? option.color : colors.border,
                      borderWidth: isSelected ? 3 : 1,
                      transform: [{ scale: isSelected ? 1.05 : 1 }],
                    },
                  ]}
                  onPress={() => handleMoodSelect(option.mood)}
                  activeOpacity={0.8}
                >
                  <View style={[
                    styles.moodIconContainer,
                    { backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : `${option.color}15` }
                  ]}>
                    {React.cloneElement(option.icon, {
                      color: isSelected ? colors.card : option.color,
                    })}
                  </View>
                  <Text style={[
                    styles.moodLabel,
                    { color: isSelected ? colors.card : colors.text.primary }
                  ]}>
                    {option.label}
                  </Text>
                  <Text style={[
                    styles.moodDescription,
                    { color: isSelected ? colors.card : colors.text.secondary }
                  ]}>
                    {option.description}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>

        <Animated.View
          style={[
            styles.infoContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={[styles.infoText, { color: colors.text.secondary }]}>
            💡 Tip: Regular mood tracking helps identify patterns and triggers in your emotional well-being.
          </Text>
        </Animated.View>
      </ScrollView>

      <Animated.View
        style={[
          styles.footer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.nextButton,
            {
              backgroundColor: selectedMood ? colors.primary : colors.border,
              opacity: selectedMood ? 1 : 0.6,
            }
          ]}
          onPress={handleNext}
          activeOpacity={0.8}
        >
          <Text style={[
            styles.nextButtonText,
            { color: selectedMood ? colors.card : colors.text.muted }
          ]}>
            {selectedMood ? 'Great choice!' : 'Skip for now'}
          </Text>
          <ArrowRight size={20} color={selectedMood ? colors.card : colors.text.muted} />
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    padding: 8,
  },
  progressContainer: {
    flexDirection: 'row',
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconBackground: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  moodContainer: {
    marginBottom: 30,
  },
  questionText: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 24,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  moodButton: {
    width: (width - 96) / 2, // Adjusted for ScrollView padding
    aspectRatio: 0.9, // Slightly less square for better fit
    borderRadius: 20,
    padding: 12, // Reduced padding slightly
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    elevation: 2,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  moodIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  moodLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  moodDescription: {
    fontSize: 12,
    textAlign: 'center',
  },
  infoContainer: {
    backgroundColor: 'rgba(79, 70, 229, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 25,
    elevation: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  nextButtonText: {
    fontSize: 18,
    fontWeight: '700',
    marginRight: 8,
  },
});
