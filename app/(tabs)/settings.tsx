import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  TextInput,
  Modal,
  Animated,
  Easing,
  Linking,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Button } from '@/components/Button';
import { useTheme } from '@/store/theme-store';
import { useAuthStore } from '@/store/auth-store';
import { useNetworkStore } from '@/store/network-store';
import { useChatStore } from '@/store/chat-store';
import { useJournalStore } from '@/store/journal-store';
import { useMoodStore } from '@/store/mood-store';
import { useSleepStore } from '@/store/sleep-store';
import { useNotificationStore } from '@/store/notification-store';
import { OfflineIndicator } from '@/components/OfflineIndicator';
import { useRouter } from 'expo-router';
import {
  Moon, Shield, HelpCircle, Info, LogOut,
  ChevronRight, Edit3, X, Trash2, RefreshCw,
  Wifi, WifiOff, Bell, Activity, Phone,
} from 'lucide-react-native';

// ─── Palette ──────────────────────────────────────────────────────────────────
const P = {
  forest:     '#1A4A34',
  forestMid:  '#2D6B52',
  forestLite: '#3E8B6A',
  terra:      '#B85C38',
  gold:       '#C08B3A',
  goldLight:  '#E8BA6A',
  danger:     '#B33A3A',
  dangerLite: '#D45C5C',
  cream:      '#FAF7F0',
  sand2:      '#E0D5BE',
  warmWhite:  '#FFFEFB',
  charcoal:   '#1A2218',
  mid:        '#5B7265',
  muted:      '#8FA89E',
  white:      '#FFFFFF',
  green:      '#4CAF7A',
  darkBg:     '#111B15',
  darkCard:   '#182317',
  darkCard2:  '#1E2D22',
  forestA08:  '#1A4A3414',
  forestA10:  '#1A4A341A',
  forestA12:  '#1A4A341F',
  forestA18:  '#1A4A342E',
  forestA25:  '#1A4A3440',
  dangerA08:  '#B33A3A14',
  dangerA20:  '#B33A3A33',
  goldA15:    '#C08B3A26',
};

// ─── FadeSlide ────────────────────────────────────────────────────────────────
function FadeSlide({
  children,
  delay = 0,
  fromY = 18,
}: {
  children: React.ReactNode;
  delay?: number;
  fromY?: number;
}) {
  const fade  = React.useRef(new Animated.Value(0)).current;
  const slide = React.useRef(new Animated.Value(fromY)).current;

  React.useEffect(() => {
    const t = setTimeout(() =>
      Animated.parallel([
        Animated.timing(fade,  { toValue: 1, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(slide, { toValue: 0, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]).start(),
      delay
    );
    return () => clearTimeout(t);
  }, []);

  return (
    <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }] }}>
      {children}
    </Animated.View>
  );
}

// ─── SettingRow ───────────────────────────────────────────────────────────────
type SettingRowProps = {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  subtitle?: string;
  isDestructive?: boolean;
  right?: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  txtPrim: string;
  txtSec: string;
  border: string;
  showDivider?: boolean;
};

function SettingRow({
  icon, iconBg, label, subtitle, isDestructive,
  right, onPress, disabled, txtPrim, txtSec, border, showDivider,
}: SettingRowProps) {
  return (
    <>
      <TouchableOpacity
        style={S.row}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={onPress ? 0.65 : 1}
      >
        <View style={[S.iconWrap, { backgroundColor: iconBg }]}>{icon}</View>
        <View style={S.labelWrap}>
          <Text style={[S.rowLabel, { color: isDestructive ? P.danger : txtPrim }]} numberOfLines={1}>
            {label}
          </Text>
          {subtitle ? (
            <Text style={[S.rowSub, { color: txtSec }]} numberOfLines={1}>{subtitle}</Text>
          ) : null}
        </View>
        <View style={S.rowRight}>{right}</View>
      </TouchableOpacity>
      {showDivider && <View style={[S.divider, { backgroundColor: border, marginLeft: 72 }]} />}
    </>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function SettingsScreen() {
  const router = useRouter();
  const user        = useAuthStore((s) => s.user);
  const logout      = useAuthStore((s) => s.logout);
  const updateUsername = useAuthStore((s) => s.updateUsername);
  const isLoading   = useAuthStore((s) => s.isLoading);

  const clearAllChats         = useChatStore((s) => s.clearAllChats);
  const clearAllJournalEntries = useJournalStore((s) => s.clearAllEntries);
  const clearAllMoodEntries   = useMoodStore((s) => s.clearAllEntries);
  const clearAllSleepEntries  = useSleepStore((s) => s.clearAllEntries);

  const notifEnabled = useNotificationStore((s) => s.settings.enabled && s.permissionGranted);
  const notifPermission = useNotificationStore((s) => s.permissionStatus);
  const notifLoading = useNotificationStore((s) => s.isLoading);
  const requestNotifPermissions = useNotificationStore((s) => s.requestPermissions);
  const updateNotifSettings = useNotificationStore((s) => s.updateSettings);
  const testNotification = useNotificationStore((s) => s.testNotification);

  const { isConnected, offlineQueue, syncOfflineData } = useNetworkStore();
  const { isDarkMode, colors, toggleDarkMode } = useTheme();

  const [showUsernameModal, setShowUsernameModal] = React.useState(false);
  const [newUsername, setNewUsername] = React.useState(user?.username || '');

  // Theme tokens
  const bg      = isDarkMode ? P.darkBg    : P.cream;
  const cardBg  = isDarkMode ? P.darkCard  : P.warmWhite;
  const txtPrim = isDarkMode ? '#EEF2EF'   : P.charcoal;
  const txtSec  = isDarkMode ? '#7A9A8E'   : P.mid;
  const border  = isDarkMode ? 'rgba(62,139,106,0.15)' : 'rgba(26,74,52,0.08)';

  const handleEditUsername = () => {
    setNewUsername(user?.username || '');
    setShowUsernameModal(true);
  };

  const handleSaveUsername = async () => {
    if (!newUsername.trim()) {
      Alert.alert('Error', 'Username cannot be empty');
      return;
    }
    if (newUsername.trim() === user?.username) {
      setShowUsernameModal(false);
      return;
    }
    try {
      await updateUsername(newUsername.trim());
      setShowUsernameModal(false);
      Alert.alert('Success', 'Username updated successfully!');
    } catch {
      Alert.alert('Error', 'Failed to update username. Please try again.');
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => { await logout(); router.replace('/(auth)'); } },
    ]);
  };

  const handleClearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete ALL your chat messages, journal entries, and mood tracking data. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            clearAllChats();
            clearAllJournalEntries();
            clearAllMoodEntries();
            clearAllSleepEntries();
            Alert.alert('Data Cleared', 'All your data has been successfully cleared.');
          },
        },
      ]
    );
  };

  const initials = (user?.username || 'U').charAt(0).toUpperCase();
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={[S.root, { backgroundColor: bg }]} edges={[]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <OfflineIndicator showDetails onSyncPress={syncOfflineData} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >

        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <FadeSlide delay={0}>
          <LinearGradient
            colors={isDarkMode ? [P.darkCard2, '#0E1A12'] : [P.forest, '#0E2A1C']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[S.hero, { paddingTop: insets.top + 48 }]}
          >
            <View style={S.blob1} />
            <View style={S.blob2} />
            <View style={S.blob3} />

            <View style={S.eyebrowRow}>
              <View style={S.eyebrowPill}>
                <Text style={S.eyebrowPillText}>Account</Text>
              </View>
            </View>

            <Text style={S.heroTitle}>
              My{'\n'}
              <Text style={{ color: P.goldLight, fontStyle: 'italic' }}>Settings</Text>
            </Text>
          </LinearGradient>
        </FadeSlide>

        {/* ── Profile Card — floats off hero ───────────────────────────── */}
        <FadeSlide delay={60}>
          <View style={S.profileWrap}>
            <View style={[S.profileCard, { backgroundColor: cardBg }]}>
              {/* Avatar */}
              <LinearGradient
                colors={[P.forest, P.forestLite]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={S.avatar}
              >
                <Text style={S.avatarLetter}>{initials}</Text>
              </LinearGradient>

              <View style={S.profileInfo}>
                <Text style={[S.profileName, { color: txtPrim }]} numberOfLines={1}>
                  {user?.username || 'User'}
                </Text>
                <Text style={[S.profileHint, { color: txtSec }]}>Tap to edit your profile</Text>
              </View>

              <TouchableOpacity
                style={[S.editBtn, { backgroundColor: P.forestA10, borderColor: P.forestA18 }]}
                onPress={handleEditUsername}
                activeOpacity={0.7}
              >
                <Edit3 size={17} color={P.forest} strokeWidth={2.2} />
              </TouchableOpacity>
            </View>
          </View>
        </FadeSlide>

        {/* ── Sections ─────────────────────────────────────────────────── */}
        <View style={S.sections}>

          {/* Connection */}
          <FadeSlide delay={100}>
            <View style={S.section}>
              <Text style={[S.sectionLabel, { color: P.muted }]}>Connection</Text>
              <View style={[S.card, { backgroundColor: cardBg, borderColor: border }]}>
                <SettingRow
                  icon={
                    isConnected
                      ? <Wifi size={18} color={P.green} strokeWidth={2} />
                      : <WifiOff size={18} color={P.gold} strokeWidth={2} />
                  }
                  iconBg={isConnected ? 'rgba(76,175,122,0.12)' : P.goldA15}
                  label="Network Status"
                  subtitle={
                    isConnected
                      ? offlineQueue.length > 0 ? `Syncing ${offlineQueue.length} items…` : 'All data is up to date'
                      : 'Your data is saved locally'
                  }
                  right={
                    <Text style={{ fontSize: 13, fontWeight: '700', color: isConnected ? P.forestMid : P.gold }}>
                      {isConnected ? 'Online' : 'Offline'}
                    </Text>
                  }
                  txtPrim={txtPrim} txtSec={txtSec} border={border}
                  showDivider={offlineQueue.length > 0}
                />
                {offlineQueue.length > 0 && (
                  <SettingRow
                    icon={<RefreshCw size={18} color={P.forest} strokeWidth={2} />}
                    iconBg={P.forestA10}
                    label="Sync Pending Data"
                    subtitle={`${offlineQueue.length} items waiting to sync`}
                    right={<ChevronRight size={18} color={P.muted} strokeWidth={2} />}
                    onPress={syncOfflineData}
                    txtPrim={txtPrim} txtSec={txtSec} border={border}
                  />
                )}
              </View>
            </View>
          </FadeSlide>

          {/* Preferences */}
          <FadeSlide delay={140}>
            <View style={S.section}>
              <Text style={[S.sectionLabel, { color: P.muted }]}>Preferences</Text>
              <View style={[S.card, { backgroundColor: cardBg, borderColor: border }]}>
                <SettingRow
                  icon={<Moon size={18} color={P.gold} strokeWidth={2} />}
                  iconBg={P.goldA15}
                  label="Dark Mode"
                  right={
                    <Switch
                      value={isDarkMode}
                      onValueChange={toggleDarkMode}
                      trackColor={{ false: isDarkMode ? '#2E3D35' : P.sand2, true: P.forest }}
                      thumbColor={P.white}
                      ios_backgroundColor={isDarkMode ? '#2E3D35' : P.sand2}
                    />
                  }
                  disabled
                  txtPrim={txtPrim} txtSec={txtSec} border={border}
                  showDivider
                />
                <SettingRow
                  icon={<Bell size={18} color={P.forestMid} strokeWidth={2} />}
                  iconBg={P.forestA10}
                  label="Notifications"
                  subtitle={
                    notifPermission === 'denied'
                      ? 'Tap to open system settings'
                      : notifEnabled
                        ? '4 daily reminders (8am, 12pm, 4pm, 8pm)'
                        : 'Enable 4 daily wellness reminders'
                  }
                  onPress={
                    notifPermission === 'denied'
                      ? () => Linking.openSettings()
                      : notifEnabled
                        ? () => testNotification()
                        : undefined
                  }
                  right={
                    <Switch
                      value={notifEnabled}
                      disabled={notifLoading}
                      onValueChange={async (on) => {
                        if (on) {
                          const granted = await requestNotifPermissions();
                          if (!granted) {
                            Alert.alert(
                              'Notifications blocked',
                              Platform.OS === 'ios'
                                ? 'Enable notifications for InnerEase in Settings.'
                                : 'Enable notifications for InnerEase in app settings.',
                              [
                                { text: 'Cancel', style: 'cancel' },
                                { text: 'Open settings', onPress: () => Linking.openSettings() },
                              ]
                            );
                            return;
                          }
                          await updateNotifSettings({ enabled: true });
                        } else {
                          await updateNotifSettings({ enabled: false });
                        }
                      }}
                      trackColor={{ false: P.sand2, true: P.forest }}
                      thumbColor={P.white}
                      ios_backgroundColor={isDarkMode ? '#2E3D35' : P.sand2}
                    />
                  }
                  txtPrim={txtPrim} txtSec={txtSec} border={border}
                />
              </View>
            </View>
          </FadeSlide>

          {/* Privacy */}
          <FadeSlide delay={180}>
            <View style={S.section}>
              <Text style={[S.sectionLabel, { color: P.muted }]}>Privacy & Security</Text>
              <View style={[S.card, { backgroundColor: cardBg, borderColor: border }]}>
                <SettingRow
                  icon={<Shield size={18} color={P.forestMid} strokeWidth={2} />}
                  iconBg={P.forestA10}
                  label="Privacy Policy"
                  right={<ChevronRight size={18} color={P.muted} strokeWidth={2} />}
                  onPress={() => router.push('/(settings)/privacy' as any)}
                  txtPrim={txtPrim} txtSec={txtSec} border={border}
                  showDivider
                />
                <SettingRow
                  icon={<Shield size={18} color={P.forestMid} strokeWidth={2} />}
                  iconBg={P.forestA10}
                  label="Terms of Service"
                  right={<ChevronRight size={18} color={P.muted} strokeWidth={2} />}
                  onPress={() => router.push('/(settings)/terms' as any)}
                  txtPrim={txtPrim} txtSec={txtSec} border={border}
                />
              </View>
            </View>
          </FadeSlide>

          {/* Support */}
          <FadeSlide delay={220}>
            <View style={S.section}>
              <Text style={[S.sectionLabel, { color: P.muted }]}>Support</Text>
              <View style={[S.card, { backgroundColor: cardBg, borderColor: border }]}>
                <SettingRow
                  icon={<Activity size={18} color={P.forestMid} strokeWidth={2} />}
                  iconBg={P.forestA10}
                  label="Wellness insights"
                  subtitle="Mood, sleep & journal risk patterns"
                  right={<ChevronRight size={18} color={P.muted} strokeWidth={2} />}
                  onPress={() => router.push('/wellness')}
                  txtPrim={txtPrim} txtSec={txtSec} border={border}
                  showDivider
                />
                <SettingRow
                  icon={<Phone size={18} color={P.danger} strokeWidth={2} />}
                  iconBg={P.dangerA08}
                  label="Crisis helplines"
                  subtitle="Ghana & Nigeria emergency numbers"
                  right={<ChevronRight size={18} color={P.muted} strokeWidth={2} />}
                  onPress={() => router.push('/crisis')}
                  txtPrim={txtPrim} txtSec={txtSec} border={border}
                  showDivider
                />
                <SettingRow
                  icon={<HelpCircle size={18} color={P.forestMid} strokeWidth={2} />}
                  iconBg={P.forestA10}
                  label="Help Center"
                  right={<ChevronRight size={18} color={P.muted} strokeWidth={2} />}
                  onPress={() => router.push('/(settings)/help' as any)}
                  txtPrim={txtPrim} txtSec={txtSec} border={border}
                  showDivider
                />
                <SettingRow
                  icon={<Info size={18} color={P.gold} strokeWidth={2} />}
                  iconBg={P.goldA15}
                  label="About InnerEase"
                  right={
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Text style={{ fontSize: 11, color: P.muted }}>v1.0.0</Text>
                      <ChevronRight size={18} color={P.muted} strokeWidth={2} />
                    </View>
                  }
                  onPress={() => router.push('/(settings)/about' as any)}
                  txtPrim={txtPrim} txtSec={txtSec} border={border}
                  showDivider
                />
                <SettingRow
                  icon={<Trash2 size={18} color={P.danger} strokeWidth={2} />}
                  iconBg={P.dangerA08}
                  label="Clear All Data"
                  subtitle="Delete all chats, journals, mood & sleep data"
                  isDestructive
                  right={<ChevronRight size={18} color={P.danger} strokeWidth={2} style={{ opacity: 0.6 }} />}
                  onPress={handleClearAllData}
                  txtPrim={txtPrim} txtSec={txtSec} border={border}
                />
              </View>
            </View>
          </FadeSlide>

          {/* Sign out */}
          <FadeSlide delay={260}>
            <TouchableOpacity
              style={[S.logoutBtn, { backgroundColor: P.dangerA08, borderColor: P.dangerA20 }]}
              onPress={handleLogout}
              activeOpacity={0.75}
            >
              <LogOut size={19} color={P.danger} strokeWidth={2.5} />
              <Text style={[S.logoutLabel, { color: P.danger }]}>Sign out</Text>
              <ChevronRight size={17} color={P.danger} strokeWidth={2} style={{ opacity: 0.6 }} />
            </TouchableOpacity>
            <Text style={[S.versionText, { color: P.muted }]}>
              InnerEase · 1.0.0 · Nana Baako Tech Studios
            </Text>
          </FadeSlide>

        </View>
      </ScrollView>

      {/* ── Username Modal ───────────────────────────────────────────────── */}
      <Modal
        visible={showUsernameModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowUsernameModal(false)}
      >
        <View style={S.modalOverlay}>
          <View style={[S.modalContainer, { backgroundColor: cardBg }]}>
            {/* Modal header */}
            <View style={[S.modalHeader, { borderBottomColor: border }]}>
              <Text style={[S.modalTitle, { color: txtPrim }]}>Edit Username</Text>
              <TouchableOpacity
                style={[S.modalCloseBtn, { backgroundColor: P.forestA10 }]}
                onPress={() => setShowUsernameModal(false)}
              >
                <X size={18} color={txtPrim} strokeWidth={2.2} />
              </TouchableOpacity>
            </View>

            {/* Modal body */}
            <View style={S.modalBody}>
              <Text style={[S.modalLabel, { color: P.muted }]}>Username</Text>
              <TextInput
                style={[S.modalInput, {
                  backgroundColor: isDarkMode ? P.darkBg : P.cream,
                  borderColor: border,
                  color: txtPrim,
                }]}
                value={newUsername}
                onChangeText={setNewUsername}
                placeholder="Enter username"
                placeholderTextColor={P.muted}
                autoFocus
                maxLength={30}
              />
              <View style={S.modalBtns}>
                <Button
                  title="Cancel"
                  variant="outline"
                  onPress={() => setShowUsernameModal(false)}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Save"
                  onPress={handleSaveUsername}
                  isLoading={isLoading}
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  root: { flex: 1 },

  // Hero
  hero: {
    paddingTop: 48, paddingBottom: 40, paddingHorizontal: 24,
    position: 'relative', overflow: 'hidden',
  },
  blob1: { position: 'absolute', top: -50, right: -50, width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(62,139,106,0.2)' },
  blob2: { position: 'absolute', bottom: -40, left: -20, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(184,92,56,0.15)' },
  blob3: { position: 'absolute', top: 24, left: '42%', width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(192,139,58,0.16)' },

  eyebrowRow:      { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  eyebrowPill:     { backgroundColor: 'rgba(192,139,58,0.22)', borderWidth: 1, borderColor: 'rgba(232,186,106,0.38)', borderRadius: 100, paddingVertical: 5, paddingHorizontal: 14 },
  eyebrowPillText: { fontSize: 10, fontWeight: '700', letterSpacing: 1.3, textTransform: 'uppercase', color: '#E8BA6A' },

  heroTitle: { fontSize: 40, fontWeight: '900', letterSpacing: -0.8, lineHeight: 46, color: '#F0EDE8' },

  // Profile card
  profileWrap: {
    marginHorizontal: 14, marginTop: -28,
    shadowColor: '#1A4A34',
    shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.18, shadowRadius: 32, elevation: 14,
    marginBottom: 22,
  },
  profileCard:  { borderRadius: 24, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar:       { width: 60, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarLetter: { fontSize: 26, fontWeight: '800', color: '#FFFFFF' },
  profileInfo:  { flex: 1, minWidth: 0 },
  profileName:  { fontSize: 18, fontWeight: '800', marginBottom: 3 },
  profileHint:  { fontSize: 12 },
  editBtn:      { width: 42, height: 42, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },

  // Sections
  sections: { paddingHorizontal: 14 },
  section:  { marginBottom: 22 },
  sectionLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 1.1, textTransform: 'uppercase', marginBottom: 9, marginLeft: 2 },

  // Settings card
  card: { borderRadius: 22, borderWidth: 1, overflow: 'hidden', shadowColor: 'rgba(26,74,52,0.05)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 14, elevation: 2 },

  row:      { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, paddingHorizontal: 18, minHeight: 56 },
  iconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  labelWrap:{ flex: 1, minWidth: 0 },
  rowLabel: { fontSize: 15, fontWeight: '600', marginBottom: 1 },
  rowSub:   { fontSize: 12 },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  divider:  { height: StyleSheet.hairlineWidth },

  // Logout
  logoutBtn:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 16, paddingHorizontal: 24, borderRadius: 16, borderWidth: 1.5, marginBottom: 20 },
  logoutLabel: { fontSize: 15, fontWeight: '700', flex: 1, textAlign: 'center' },
  versionText: { fontSize: 11, textAlign: 'center', marginBottom: 8 },

  // Modal
  modalOverlay:   { flex: 1, backgroundColor: 'rgba(10,20,15,0.55)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modalContainer: { width: '100%', maxWidth: 360, borderRadius: 26, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.2, shadowRadius: 28, elevation: 14 },
  modalHeader:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 18, borderBottomWidth: 1 },
  modalTitle:     { fontSize: 19, fontWeight: '800' },
  modalCloseBtn:  { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  modalBody:      { padding: 20 },
  modalLabel:     { fontSize: 10, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 8 },
  modalInput:     { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 15, marginBottom: 18 },
  modalBtns:      { flexDirection: 'row', gap: 10 },
});