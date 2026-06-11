import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Easing,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/store/theme-store';
import { useAuthStore } from '@/store/auth-store';
import { User, Shield, ArrowRight, Sparkles } from 'lucide-react-native';

const P = {
  forest: '#1E4D3A',
  forestLite: '#3E8A6A',
  terra: '#B85C38',
  forestA10: '#1E4D3A1A',
  terraA10: '#B85C381A',
  goldLight: '#E8BA6A',
  cream: '#FAF7F2',
  darkBg: '#131D18',
  darkCard: '#1A2B23',
};

function FadeSlide({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(20)).current;
  useEffect(() => {
    const t = setTimeout(() =>
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(slide, { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]).start(), delay);
    return () => clearTimeout(t);
  }, []);
  return <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }] }}>{children}</Animated.View>;
}

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDarkMode } = useTheme();
  const anonymousLogin = useAuthStore((state) => state.anonymousLogin);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);

  const [username, setUsername] = useState('');
  const [usernameError, setUsernameError] = useState('');

  const validateUsername = () => {
    if (!username.trim()) {
      setUsernameError('Please enter a username');
      return false;
    }
    if (username.length < 3) {
      setUsernameError('Username must be at least 3 characters');
      return false;
    }
    setUsernameError('');
    return true;
  };

  const handleLogin = async () => {
    if (!validateUsername()) return;
    try {
      await anonymousLogin(username);
      router.replace('/(tabs)');
    } catch (err) {
      console.error('Login error:', err);
    }
  };

  const bg = isDarkMode ? P.darkBg : P.cream;
  const cardBg = isDarkMode ? P.darkCard : '#F0F5F2';
  const txtPrim = isDarkMode ? '#EEF2EF' : '#1A2621';
  const txtSec = isDarkMode ? '#7A9A8E' : '#6B8279';

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]} showsVerticalScrollIndicator={false}>
          {/* Hero */}
          <LinearGradient
            colors={isDarkMode ? [P.darkCard, '#0E1A12'] : [P.forest, '#0E2A1C']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.hero, { paddingTop: insets.top + 32 }]}
          >
            <View style={[styles.deco1, { backgroundColor: P.forestA10 }]} />
            <View style={[styles.deco2, { backgroundColor: P.terraA10 }]} />
            <View style={[styles.eyebrowPill, { backgroundColor: 'rgba(232,186,106,0.22)', borderColor: 'rgba(232,186,106,0.38)' }]}>
              <Sparkles size={12} color={P.goldLight} />
              <Text style={styles.eyebrowText}>Welcome</Text>
            </View>
            <Text style={styles.heroTitle}>Create your{'\n'}anonymous profile</Text>
            <Text style={styles.heroSub}>
              Just a username — no email, phone, or personal info. Your privacy comes first.
            </Text>
          </LinearGradient>

          {/* Form card */}
          <View style={[styles.formCard, { backgroundColor: cardBg }]}>
            <FadeSlide delay={80}>
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: txtPrim }]}>Choose a username</Text>
                <View style={[
                  styles.inputWrapper,
                  {
                    backgroundColor: isDarkMode ? '#243320' : '#FFFFFF',
                    borderColor: usernameError ? colors.button.danger : (isDarkMode ? 'rgba(62,138,106,0.2)' : 'rgba(30,77,58,0.12)'),
                  }
                ]}>
                  <User size={20} color={txtSec} strokeWidth={2} />
                  <TextInput
                    style={[styles.input, { color: txtPrim }]}
                    placeholder="e.g. peaceful_mind"
                    placeholderTextColor={colors.text.muted}
                    value={username}
                    onChangeText={(t) => { setUsername(t); setUsernameError(''); }}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
                {usernameError ? (
                  <Text style={[styles.errorText, { color: colors.button.danger }]}>{usernameError}</Text>
                ) : null}
              </View>

              <View style={[styles.infoBox, { backgroundColor: isDarkMode ? P.forestA10 : 'rgba(30,77,58,0.08)' }]}>
                <Shield size={18} color={P.forest} strokeWidth={2} />
                <Text style={[styles.infoText, { color: txtSec }]}>
                  Your username is how therapists will identify you in chat. You can change it anytime in settings.
                </Text>
              </View>

              {error ? (
                <Text style={[styles.errorText, { color: colors.button.danger }]}>{error}</Text>
              ) : null}

              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: P.forest }]}
                onPress={handleLogin}
                disabled={isLoading}
                activeOpacity={0.85}
              >
                {isLoading ? (
                  <Text style={styles.primaryBtnText}>Signing in…</Text>
                ) : (
                  <>
                    <Text style={styles.primaryBtnText}>Continue Anonymously</Text>
                    <ArrowRight size={20} color="#FFFFFF" strokeWidth={2.5} />
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity style={styles.termsBtn} onPress={() => {}}>
                <Text style={[styles.termsText, { color: colors.text.muted }]}>
                  By continuing, you agree to our Terms of Service and Privacy Policy
                </Text>
              </TouchableOpacity>
            </FadeSlide>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardAvoidingView: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  hero: {
    paddingHorizontal: 24,
    paddingBottom: 36,
    position: 'relative',
    overflow: 'hidden',
  },
  deco1: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
  },
  deco2: {
    position: 'absolute',
    bottom: -30,
    left: -30,
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  eyebrowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 100,
    borderWidth: 1,
    marginBottom: 20,
  },
  eyebrowText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: '#E8BA6A',
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#F0EDE8',
    letterSpacing: -0.5,
    lineHeight: 40,
    marginBottom: 12,
  },
  heroSub: {
    fontSize: 15,
    color: 'rgba(240,237,232,0.75)',
    lineHeight: 22,
    maxWidth: 300,
  },
  formCard: {
    marginHorizontal: 20,
    marginTop: -20,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#1E4D3A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  inputGroup: { marginBottom: 20 },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderWidth: 1.5,
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
  errorText: {
    fontSize: 13,
    marginTop: 8,
  },
  infoBox: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
    gap: 12,
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    gap: 10,
    marginBottom: 20,
    shadowColor: '#1E4D3A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  primaryBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  termsBtn: { alignItems: 'center' },
  termsText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});