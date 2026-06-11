import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Easing,
} from 'react-native';
import { useRouter, useRootNavigationState } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/store/theme-store';
import { useAuthStore } from '@/store/auth-store';
import { useOnboardingStore } from '@/store/onboarding-store';

const { width, height } = Dimensions.get('window');

// ─── Floating Orb ──────────────────────────────────────────────────────────────
function FloatingOrb({
  size,
  color,
  style,
  delay = 0,
}: {
  size: number;
  color: string;
  style?: object;
  delay?: number;
}) {
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(floatAnim, {
            toValue: 1,
            duration: 3800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(floatAnim, {
            toValue: 0,
            duration: 3800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      ).start();
    }, delay);
  }, []);

  return (
    <Animated.View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          position: 'absolute',
          opacity: 0.18,
          transform: [
            {
              translateY: floatAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -22],
              }),
            },
          ],
        },
        style,
      ]}
    />
  );
}

// ─── Breath Ring ───────────────────────────────────────────────────────────────
function BreathRing({ color }: { color: string }) {
  const breathAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(breathAnim, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(breathAnim, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <>
      {[1, 2, 3].map((i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            width: 112 + i * 28,
            height: 112 + i * 28,
            borderRadius: (112 + i * 28) / 2,
            borderWidth: 1,
            borderColor: color,
            opacity: breathAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.08 / i, 0.22 / i],
            }),
            transform: [
              {
                scale: breathAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 1.06 + i * 0.02],
                }),
              },
            ],
          }}
        />
      ))}
    </>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function SplashScreen() {
  const router = useRouter();
  const navigationState = useRootNavigationState();
  const { colors, isDarkMode } = useTheme();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasCompletedOnboarding = useOnboardingStore(
    (state) => state.hasCompletedOnboarding
  );

  // Animation refs
  const masterFade = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const logoFade = useRef(new Animated.Value(0)).current;
  const titleSlide = useRef(new Animated.Value(30)).current;
  const titleFade = useRef(new Animated.Value(0)).current;
  const taglineSlide = useRef(new Animated.Value(20)).current;
  const taglineFade = useRef(new Animated.Value(0)).current;
  const dotProgress = useRef(new Animated.Value(0)).current;
  const lineWidth = useRef(new Animated.Value(0)).current;

  // Palette — works regardless of theme store colors
  const palette = {
    bg: isDarkMode ? '#0D1B2A' : '#F7F3EE',
    orb1: isDarkMode ? '#3ECFCF' : '#4ECDC4',
    orb2: isDarkMode ? '#E8A87C' : '#F7A072',
    orb3: isDarkMode ? '#2D6A4F' : '#52B788',
    accent: isDarkMode ? '#3ECFCF' : '#2A9D8F',
    gold: isDarkMode ? '#E8A87C' : '#E76F51',
    textPrimary: isDarkMode ? '#EEF2F7' : '#1A2535',
    textSecondary: isDarkMode ? '#8BA3BC' : '#6B7C93',
    ring: isDarkMode ? '#3ECFCF' : '#2A9D8F',
    gradStart: isDarkMode ? '#0D1B2A' : '#F7F3EE',
    gradMid: isDarkMode ? '#112233' : '#EDF4F2',
    gradEnd: isDarkMode ? '#0A1520' : '#F0EAE2',
  };

  useEffect(() => {
    // Staggered entrance sequence
    Animated.sequence([
      Animated.timing(masterFade, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 40,
          friction: 6,
          useNativeDriver: true,
        }),
        Animated.timing(logoFade, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(titleFade, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(titleSlide, {
          toValue: 0,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(taglineFade, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(taglineSlide, {
          toValue: 0,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(lineWidth, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false, // width can't use native driver
        }),
      ]),
    ]).start();

    // Loading dot loop
    Animated.loop(
      Animated.timing(dotProgress, {
        toValue: 3,
        duration: 1400,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    ).start();
  }, []);

  useEffect(() => {
    if (!navigationState?.key) return;

    const t = setTimeout(() => {
      if (isAuthenticated) {
        router.replace('/(tabs)');
      } else if (hasCompletedOnboarding) {
        router.replace('/(auth)');
      } else {
        router.replace('/(onboarding)');
      }
    }, 3000);
    return () => clearTimeout(t);
  }, [isAuthenticated, hasCompletedOnboarding, router, navigationState?.key]);

  // Helper — dot opacity based on progress
  const dotOpacity = (index: number) =>
    dotProgress.interpolate({
      inputRange: [index - 0.5, index, index + 0.5, index + 1, index + 1.5],
      outputRange: [0.2, 1, 0.2, 0.2, 0.2],
      extrapolate: 'clamp',
    });

  return (
    <View style={[styles.root, { backgroundColor: palette.bg }]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />

      {/* Background gradient */}
      <LinearGradient
        colors={[palette.gradStart, palette.gradMid, palette.gradEnd]}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
      />

      {/* Ambient orbs */}
      <Animated.View style={{ opacity: masterFade }}>
        <FloatingOrb
          size={260}
          color={palette.orb1}
          style={{ top: -60, left: -80 }}
          delay={0}
        />
        <FloatingOrb
          size={200}
          color={palette.orb2}
          style={{ top: height * 0.25, right: -60 }}
          delay={600}
        />
        <FloatingOrb
          size={180}
          color={palette.orb3}
          style={{ bottom: height * 0.15, left: -40 }}
          delay={1200}
        />
        <FloatingOrb
          size={120}
          color={palette.gold}
          style={{ bottom: 60, right: 20 }}
          delay={900}
        />
      </Animated.View>

      <SafeAreaView style={styles.safe}>
        {/* ── Logo area ── */}
        <View style={styles.logoArea}>
          <Animated.View
            style={{
              opacity: logoFade,
              transform: [{ scale: logoScale }],
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Breath rings behind logo */}
            <BreathRing color={palette.ring} />

            {/* Logo circle */}
            <LinearGradient
              colors={[palette.accent, palette.orb3, palette.gold]}
              style={styles.logoCircle}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              {/* Inner glow layer */}
              <View
                style={[
                  styles.logoInner,
                  { backgroundColor: isDarkMode ? '#0D1B2A' : '#F7F3EE' },
                ]}
              >
                {/* Stylised leaf / mind glyph — pure shapes, no icon lib needed */}
                <View style={styles.glyphWrap}>
                  <View
                    style={[
                      styles.glyphLeafLeft,
                      { borderColor: palette.accent },
                    ]}
                  />
                  <View
                    style={[
                      styles.glyphLeafRight,
                      { borderColor: palette.gold },
                    ]}
                  />
                  <View
                    style={[styles.glyphDot, { backgroundColor: palette.accent }]}
                  />
                </View>
              </View>
            </LinearGradient>
          </Animated.View>
        </View>

        {/* ── Text area ── */}
        <View style={styles.textArea}>
          {/* Decorative line */}
          <Animated.View
            style={{
              width: lineWidth.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 48],
              }),
              height: 2,
              backgroundColor: palette.gold,
              borderRadius: 1,
              marginBottom: 18,
              alignSelf: 'center',
            }}
          />

          <Animated.Text
            style={[
              styles.title,
              {
                color: palette.textPrimary,
                opacity: titleFade,
                transform: [{ translateY: titleSlide }],
              },
            ]}
          >
            InnerEase
          </Animated.Text>

          <Animated.Text
            style={[
              styles.subtitle,
              {
                color: palette.textSecondary,
                opacity: taglineFade,
                transform: [{ translateY: taglineSlide }],
              },
            ]}
          >
            Your mental wellness companion
          </Animated.Text>
        </View>

        {/* ── Loading dots ── */}
        <Animated.View style={[styles.dotsRow, { opacity: taglineFade }]}>
          {[0, 1, 2].map((i) => (
            <Animated.View
              key={i}
              style={[
                styles.dot,
                i === 1 && styles.dotMid,
                {
                  backgroundColor: i === 1 ? palette.gold : palette.accent,
                  opacity: dotOpacity(i),
                  transform: [
                    {
                      scale: dotProgress.interpolate({
                        inputRange: [i - 0.3, i, i + 0.3],
                        outputRange: [1, 1.5, 1],
                        extrapolate: 'clamp',
                      }),
                    },
                  ],
                },
              ]}
            />
          ))}
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const LOGO_SIZE = 128;
const INNER_SIZE = 96;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safe: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 48,
  },

  // ── Logo
  logoArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoCircle: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: LOGO_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3ECFCF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 16,
  },
  logoInner: {
    width: INNER_SIZE,
    height: INNER_SIZE,
    borderRadius: INNER_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Glyph — two leaf arcs + centre dot
  glyphWrap: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  glyphLeafLeft: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2.5,
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
    left: 0,
    top: 8,
    transform: [{ rotate: '-30deg' }],
  },
  glyphLeafRight: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2.5,
    borderBottomColor: 'transparent',
    borderLeftColor: 'transparent',
    right: 0,
    top: 8,
    transform: [{ rotate: '-30deg' }],
  },
  glyphDot: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 3.5,
    top: 10,
  },

  // ── Text
  textArea: {
    alignItems: 'center',
    paddingHorizontal: 32,
    marginBottom: 8,
  },
  title: {
    fontSize: 46,
    fontWeight: '800',
    letterSpacing: -0.5,
    fontFamily: 'serif', // swap to 'Cormorant-Bold' / 'Playfair Display' when loaded
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '400',
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    textAlign: 'center',
    fontFamily: 'sans-serif', // swap to 'Nunito-Light' etc.
  },

  // ── Dots
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 16,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginHorizontal: 5,
  },
  dotMid: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
});