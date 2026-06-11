import React from 'react';
import { View, Text, StyleSheet, Image, Platform, ActivityIndicator } from 'react-native';
import { Redirect, useRouter, useRootNavigationState } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Button } from '@/components/Button';
import { useTheme } from '@/store/theme-store';
import { useAuthStore } from '@/store/auth-store';

export default function WelcomeScreen() {
  const router = useRouter();
  const navigationState = useRootNavigationState();
  const { colors, isDarkMode } = useTheme();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!navigationState?.key) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  const handleGetStarted = () => {
    router.push('/login');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Image
            source={{ uri: 'https://media.licdn.com/dms/image/D5612AQG_2t85y5gKVg/article-cover_image-shrink_720_1280/0/1683556438921?e=2147483647&v=beta&t=7KCToORTKQL9OL-B9imFNYqXTGWhs-jwi7N4Jp6baAY' }}
            style={styles.logoImage}
          />
          <Text style={[styles.appName, { color: colors.text.primary }]}>InnerEase</Text>
          <Text style={[styles.tagline, { color: colors.text.secondary }]}>Find peace within yourself</Text>
        </View>

        <View style={styles.featuresContainer}>
          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, {
              backgroundColor: colors.card,
              shadowColor: colors.shadow,
            }]}>
              <Text style={styles.featureEmoji}>🔒</Text>
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={[styles.featureTitle, { color: colors.text.primary }]}>Anonymous Support</Text>
              <Text style={[styles.featureDescription, { color: colors.text.secondary }]}>
                Connect with therapists without revealing your identity
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, {
              backgroundColor: colors.card,
              shadowColor: colors.shadow,
            }]}>
              <Text style={styles.featureEmoji}>💬</Text>
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={[styles.featureTitle, { color: colors.text.primary }]}>Professional Guidance</Text>
              <Text style={[styles.featureDescription, { color: colors.text.secondary }]}>
                Get advice from licensed mental health professionals
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, {
              backgroundColor: colors.card,
              shadowColor: colors.shadow,
            }]}>
              <Text style={styles.featureEmoji}>📝</Text>
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={[styles.featureTitle, { color: colors.text.primary }]}>Journal & Track</Text>
              <Text style={[styles.featureDescription, { color: colors.text.secondary }]}>
                Record your thoughts and monitor your emotional well-being
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <Button
            title="Get Started"
            size="large"
            onPress={handleGetStarted}
            style={styles.button}
          />
          <Text style={[styles.privacyText, { color: colors.text.muted }]}>
            Your privacy is our priority. All conversations are encrypted and anonymous.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: Platform.OS === 'ios' ? 40 : 20,
  },
  logoImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 16,
  },
  appName: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    textAlign: 'center',
  },
  featuresContainer: {
    marginVertical: 40,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  featureEmoji: {
    fontSize: 24,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  buttonContainer: {
    marginBottom: Platform.OS === 'ios' ? 20 : 10,
  },
  button: {
    marginBottom: 16,
  },
  privacyText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});