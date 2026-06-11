import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Easing,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/store/theme-store';
import { useOnboardingStore } from '@/store/onboarding-store';
import {
  CheckCircle,
  Shield,
  MessageCircle,
  TrendingUp,
  BookOpen,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Heart,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');
const P = {
  forest: '#1E4D3A',
  forestLite: '#3E8A6A',
  terra: '#B85C38',
  goldLight: '#E8BA6A',
  forestA10: '#1E4D3A1A',
  terraA10: '#B85C381A',
  cream: '#FAF7F2',
  darkBg: '#131D18',
  darkCard: '#1A2B23',
};

const benefits = [
  { icon: Shield, text: 'Anonymous and secure conversations' },
  { icon: MessageCircle, text: 'Professional therapists available 24/7' },
  { icon: TrendingUp, text: 'Track your mood and mental health progress' },
  { icon: BookOpen, text: 'Access curated mental health resources' },
  { icon: AlertCircle, text: 'Crisis support when you need it most' },
];

export default function GetStartedScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDarkMode } = useTheme();
  const completeOnboarding = useOnboardingStore((state) => state.completeOnboarding);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;
  const sparkleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.loop(
        Animated.sequence([
          Animated.timing(sparkleAnim, { toValue: 1, duration: 1800, useNativeDriver: true }),
          Animated.timing(sparkleAnim, { toValue: 0.4, duration: 1800, useNativeDriver: true }),
        ])
      ),
    ]).start();
  }, []);

  const handleGetStarted = () => {
    completeOnboarding();
    router.replace('/(auth)');
  };

  const handleBack = () => router.back();

  const bg = isDarkMode ? P.darkBg : P.cream;
  const cardBg = isDarkMode ? P.darkCard : '#F0F5F2';
  const txtPrim = isDarkMode ? '#EEF2EF' : '#1A2621';
  const txtSec = isDarkMode ? '#7A9A8E' : '#6B8279';

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <LinearGradient
          colors={isDarkMode ? [P.darkCard, '#0E1A12'] : [P.forest, '#0E2A1C']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: insets.top + 24 }]}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBack} style={[styles.backBtn, { backgroundColor: 'rgba(255,255,255,0.12)' }]} activeOpacity={0.8}>
              <ArrowLeft size={22} color="#F0EDE8" strokeWidth={2} />
            </TouchableOpacity>
            <View style={styles.progressRow}>
              {[1, 2, 3, 4].map((i) => (
                <View key={i} style={[styles.progressDot, { backgroundColor: i === 4 ? P.goldLight : 'rgba(255,255,255,0.4)' }]} />
              ))}
            </View>
            <View style={styles.placeholder} />
          </View>

          <View style={[styles.deco1, { backgroundColor: P.forestA10 }]} />
          <View style={[styles.deco2, { backgroundColor: P.terraA10 }]} />

          <Animated.View style={[styles.iconWrap, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
              <Heart size={44} color="#FFFFFF" fill="#FFFFFF" strokeWidth={1.5} />
            </View>
            <Animated.View style={[styles.sparkle, styles.sparkle1, { opacity: sparkleAnim }]}>
              <Sparkles size={18} color={P.goldLight} />
            </Animated.View>
            <Animated.View style={[styles.sparkle, styles.sparkle2, { opacity: sparkleAnim }]}>
              <CheckCircle size={16} color={P.goldLight} />
            </Animated.View>
          </Animated.View>

          <Animated.View style={[styles.titleWrap, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={[styles.eyebrowPill, { backgroundColor: 'rgba(232,186,106,0.22)', borderColor: 'rgba(232,186,106,0.38)' }]}>
              <Sparkles size={11} color={P.goldLight} />
              <Text style={styles.eyebrowText}>Almost there</Text>
            </View>
            <Text style={styles.heroTitle}>You're all set!</Text>
            <Text style={styles.heroSub}>
              Welcome to your mental wellness journey. InnerEase is ready to support you.
            </Text>
          </Animated.View>
        </LinearGradient>

        {/* Benefits card */}
        <Animated.View style={[styles.card, { backgroundColor: cardBg }, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <Text style={[styles.cardTitle, { color: txtPrim }]}>What you get with InnerEase</Text>
          {benefits.map((item, i) => {
            const Icon = item.icon;
            return (
              <View key={i} style={styles.benefitRow}>
                <View style={[styles.benefitIconWrap, { backgroundColor: isDarkMode ? P.forestA10 : 'rgba(30,77,58,0.1)' }]}>
                  <Icon size={18} color={P.forest} strokeWidth={2} />
                </View>
                <Text style={[styles.benefitText, { color: txtSec }]}>{item.text}</Text>
              </View>
            );
          })}

          <View style={[styles.privacyBox, { backgroundColor: isDarkMode ? P.forestA10 : 'rgba(30,77,58,0.08)' }]}>
            <Shield size={18} color={P.forest} strokeWidth={2} />
            <Text style={[styles.privacyText, { color: txtSec }]}>
              <Text style={{ fontWeight: '600', color: txtPrim }}>Your privacy matters.</Text> All conversations are anonymous. We never store personal information.
            </Text>
          </View>
        </Animated.View>

        {/* CTA */}
        <Animated.View style={[styles.footer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <TouchableOpacity
            style={[styles.ctaBtn, { backgroundColor: P.forest }]}
            onPress={handleGetStarted}
            activeOpacity={0.85}
          >
            <Text style={styles.ctaText}>Start Your Journey</Text>
            <ArrowRight size={20} color="#FFFFFF" strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={[styles.footerHint, { color: colors.text.muted }]}>
            Take the first step towards better mental health
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  hero: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    position: 'relative',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressRow: { flexDirection: 'row', gap: 8 },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  placeholder: { width: 44 },
  deco1: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 160,
    height: 160,
    borderRadius: 80,
  },
  deco2: {
    position: 'absolute',
    bottom: -40,
    left: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  iconWrap: {
    alignItems: 'center',
    marginBottom: 28,
    position: 'relative',
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparkle: { position: 'absolute' },
  sparkle1: { top: -4, right: 20 },
  sparkle2: { bottom: 8, left: 10 },
  titleWrap: { alignItems: 'center' },
  eyebrowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 100,
    borderWidth: 1,
    marginBottom: 16,
  },
  eyebrowText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: '#E8BA6A',
  },
  heroTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#F0EDE8',
    letterSpacing: -0.5,
    marginBottom: 10,
    textAlign: 'center',
  },
  heroSub: {
    fontSize: 16,
    color: 'rgba(240,237,232,0.8)',
    lineHeight: 24,
    textAlign: 'center',
    maxWidth: 300,
  },
  card: {
    marginHorizontal: 20,
    marginTop: -16,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#1E4D3A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 14,
  },
  benefitIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
  },
  privacyBox: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 16,
    marginTop: 8,
    gap: 12,
    alignItems: 'flex-start',
  },
  privacyText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 28,
    alignItems: 'center',
  },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 16,
    gap: 10,
    marginBottom: 14,
    width: '100%',
    maxWidth: width - 48,
    shadowColor: '#1E4D3A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  ctaText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  footerHint: {
    fontSize: 14,
    textAlign: 'center',
  },
});
