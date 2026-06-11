import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { ensureAndroidNotificationChannel } from '@/lib/notification-channel';

interface NotificationSettings {
  enabled: boolean;
  interval: '1h' | '2h';
}


interface NotificationState {
  settings: NotificationSettings;
  permissionGranted: boolean;
  permissionStatus: 'undetermined' | 'granted' | 'denied';
  hasShownOnboarding: boolean;
  isLoading: boolean;
  error: string | null;
  lastTherapistRecNotificationAt: string | null;
  lastTherapistRecNotificationId: string | null;
  dailyTherapistNotificationId: string | null;

  // Actions
  requestPermissions: () => Promise<boolean>;
  updateSettings: (settings: Partial<NotificationSettings>) => Promise<void>;
  scheduleAllNotifications: (goodMoodLeading?: boolean) => Promise<void>;
  cancelAllNotifications: () => Promise<void>;
  testNotification: () => Promise<void>;
  markOnboardingShown: () => void;
  checkPermissionStatus: () => Promise<void>;
  getScheduledNotifications: () => Promise<any[]>;
  /** When risk is high: schedule a one-time "consider messaging a therapist" notification (throttled to once per 24h). */
  scheduleTherapistRecommendationIfNeeded: () => Promise<void>;
  /** Daily "text a therapist" when bad mood leads (5+); cancel when good leads. */
  scheduleDailyTherapistNotification: () => Promise<void>;
  cancelDailyTherapistNotification: () => Promise<void>;
  /** Update notifications based on mood: therapist only when 4+ days bad/awful dominant; keep-it-up when 4+ days great/good dominant. */
  updateMoodBasedNotifications: (goodCount: number, badCount: number, dominantMood?: string) => Promise<void>;
}

// Default notification settings (not shown in UI; notifications always on when permission granted)
const defaultSettings: NotificationSettings = {
  enabled: true,
  interval: '2h',
};

// Messages for recurring wellness reminders (4× daily). Mix of check-ins and motivation.
const wellnessReminderMessages = [
  // Check-ins
  "How are you feeling? Take a moment to check in 💚",
  "Good time for a quick mood check – you matter 💙",
  "Remember to breathe. How's your day going? 🌸",
  "Take a short break and check in with yourself ✨",
  "Your mental wellness matters. How are you doing? 🧘‍♀️",
  "Quick reminder: How are you feeling right now? 💭",
  "Small check-in: Take 3 deep breaths when you can 🌬️",
  "You're doing great. How's your mood? ⭐",
  // Motivation
  "You are capable of more than you know. Keep going 💪",
  "Today is a new chance to be kind to yourself 🌟",
  "Small steps still move you forward. You've got this ✨",
  "Your progress matters, even when it feels slow 💚",
  "Believe in yourself the way others believe in you 🌸",
  "Every day you show up is a win. Proud of you ⭐",
  "You don't have to be perfect to be making progress 💙",
  "Take it one moment at a time. You're doing enough 🧘‍♀️",
  "Your feelings are valid. Your efforts are seen 💜",
  "Keep going – the fact you're trying says a lot 🌈",
  "You deserve peace and progress. Start with one small thing today ✨",
  "It's okay to rest. It's also okay to try again when you're ready 💚",
  "You are stronger than your toughest day 🌟",
  "Hope is a choice you can make today. Choose it 💙",
  "What you do today matters. You matter ⭐",
];

// When good mood is leading: encouraging + motivation + therapist + resources
const goodMoodLeadingMessages = [
  "You're doing great! Keep it up 💚",
  "Nice going! Check Resources to keep your day active ✨",
  "Keep it up! See a therapist anytime if you need support 🌟",
  "Your mood has been positive — stay active with Resources 🧘‍♀️",
  "You're on a good path. Reach out to a therapist if anything comes up 💙",
  // Extra motivation when you're in a good place
  "Your good streak is proof you can do hard things 💪",
  "Keep that momentum – you're building something real ✨",
  "You're not just okay; you're growing. Keep going 🌟",
  "Today's win is part of a bigger story. Stay curious 💚",
  "Your consistency is inspiring. Keep showing up ⭐",
];

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      settings: defaultSettings,
      permissionGranted: false,
      permissionStatus: 'undetermined',
      hasShownOnboarding: false,
      isLoading: false,
      error: null,
      lastTherapistRecNotificationAt: null,
      lastTherapistRecNotificationId: null,
      dailyTherapistNotificationId: null,

      requestPermissions: async () => {
        set({ isLoading: true, error: null });
        try {
          await ensureAndroidNotificationChannel();

          const { status: existingStatus } = await Notifications.getPermissionsAsync();
          let finalStatus = existingStatus;

          if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
          }

          const granted = finalStatus === 'granted';
          set({ 
            permissionGranted: granted, 
            permissionStatus: granted ? 'granted' : 'denied',
            isLoading: false 
          });
          
          if (granted && get().settings.enabled) {
            await get().scheduleAllNotifications();
          }
          
          return granted;
        } catch (error) {
          set({ 
            error: "Failed to request notification permissions", 
            isLoading: false,
            permissionGranted: false 
          });
          return false;
        }
      },

      updateSettings: async (newSettings: Partial<NotificationSettings>) => {
        set({ isLoading: true, error: null });
        try {
          const currentSettings = get().settings;
          const updatedSettings = { ...currentSettings, ...newSettings };
          
          set({ settings: updatedSettings });

          // If notifications are enabled, reschedule them
          if (updatedSettings.enabled && get().permissionGranted) {
            await get().cancelAllNotifications();
            await get().scheduleAllNotifications();
          } else if (!updatedSettings.enabled) {
            await get().cancelAllNotifications();
          }

          set({ isLoading: false });
        } catch (error) {
          set({ 
            error: "Failed to update notification settings", 
            isLoading: false 
          });
        }
      },

      scheduleAllNotifications: async (goodMoodLeading: boolean = false) => {
        const { settings, permissionGranted } = get();

        if (!permissionGranted || !settings.enabled) {
          return;
        }

        try {
          await Notifications.cancelAllScheduledNotificationsAsync();
          set({ dailyTherapistNotificationId: null });

          const pool = goodMoodLeading ? goodMoodLeadingMessages : wellnessReminderMessages;
          // Pick random messages (allow repeats so each slot can be different)
          const pick = () => pool[Math.floor(Math.random() * pool.length)];

          // Four daily check-ins — spread across waking hours (device local time)
          const hours = [8, 12, 16, 20]; // 8am, 12pm, 4pm, 8pm
          for (const hour of hours) {
            await Notifications.scheduleNotificationAsync({
              content: {
                title: 'InnerEase',
                body: pick(),
                data: { type: 'wellness_reminder' },
                sound: 'default',
                ...(Platform.OS === 'android' && { channelId: 'mental-wellness' }),
              },
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DAILY,
                hour,
                minute: 0,
                ...(Platform.OS === 'android' && { channelId: 'mental-wellness' }),
              },
            });
          }

          console.log('Scheduled 4 daily wellness reminders (mix of check-ins and motivation)');
        } catch (error) {
          console.error('Failed to schedule notifications:', error);
          set({ error: 'Failed to schedule notifications' });
        }
      },

      cancelAllNotifications: async () => {
        try {
          await Notifications.cancelAllScheduledNotificationsAsync();
          console.log('Cancelled all notifications');
        } catch (error) {
          console.error('Failed to cancel notifications:', error);
          set({ error: "Failed to cancel notifications" });
        }
      },

      testNotification: async () => {
        const { permissionGranted } = get();
        
        if (!permissionGranted) {
          const granted = await get().requestPermissions();
          if (!granted) {
            set({ error: "Notification permissions required for test" });
            return;
          }
        }

        try {
          const testDate = new Date();
          testDate.setSeconds(testDate.getSeconds() + 3); // 3 seconds from now
          
          await Notifications.scheduleNotificationAsync({
            content: {
              title: "InnerEase Test Notification",
              body: `Notifications are working! Current time: ${new Date().toLocaleTimeString()} 🌟`,
              data: { type: 'test' },
              sound: 'default',
              ...(Platform.OS === 'android' && { channelId: 'mental-wellness' }),
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: testDate,
              ...(Platform.OS === 'android' && { channelId: 'mental-wellness' }),
            },
          });
          
          console.log(`Test notification scheduled for: ${testDate.toLocaleString()}`);
        } catch (error) {
          console.error('Failed to send test notification:', error);
          set({ error: "Failed to send test notification" });
        }
      },

      markOnboardingShown: () => {
        set({ hasShownOnboarding: true });
      },

      checkPermissionStatus: async () => {
        try {
          const { status } = await Notifications.getPermissionsAsync();
          const granted = status === 'granted';
          set({ 
            permissionGranted: granted,
            permissionStatus: status as 'undetermined' | 'granted' | 'denied'
          });
        } catch (error) {
          console.error('Failed to check permission status:', error);
        }
      },

      scheduleTherapistRecommendationIfNeeded: async () => {
        const { permissionGranted, lastTherapistRecNotificationAt, lastTherapistRecNotificationId } = get();
        const now = Date.now();
        const oneDayMs = 24 * 60 * 60 * 1000;
        if (!permissionGranted) return;
        if (lastTherapistRecNotificationAt && now - new Date(lastTherapistRecNotificationAt).getTime() < oneDayMs) {
          return;
        }
        try {
          if (lastTherapistRecNotificationId) {
            try {
              await Notifications.cancelScheduledNotificationAsync(lastTherapistRecNotificationId);
            } catch (_) {}
          }
          const triggerDate = new Date();
          triggerDate.setMinutes(triggerDate.getMinutes() + 5);
          const id = await Notifications.scheduleNotificationAsync({
            content: {
              title: 'InnerEase',
              body: 'Your recent patterns suggest it might help to talk to someone. Consider messaging a therapist.',
              data: { type: 'therapist_recommendation' },
              sound: 'default',
              ...(Platform.OS === 'android' && { channelId: 'mental-wellness' }),
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: triggerDate,
              ...(Platform.OS === 'android' && { channelId: 'mental-wellness' }),
            },
          });
          set({ lastTherapistRecNotificationAt: new Date().toISOString(), lastTherapistRecNotificationId: id });
        } catch (e) {
          console.warn('Schedule therapist rec notification failed', e);
        }
      },

      scheduleDailyTherapistNotification: async () => {
        const { permissionGranted, dailyTherapistNotificationId } = get();
        if (!permissionGranted) return;
        try {
          if (dailyTherapistNotificationId) {
            try {
              await Notifications.cancelScheduledNotificationAsync(dailyTherapistNotificationId);
            } catch (_) {}
          }
          const id = await Notifications.scheduleNotificationAsync({
            content: {
              title: 'InnerEase',
              body: 'You\'ve been having a tough time lately. Consider texting a therapist — we\'re here for you.',
              data: { type: 'daily_therapist' },
              sound: 'default',
              ...(Platform.OS === 'android' && { channelId: 'mental-wellness' }),
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DAILY,
              hour: 10,
              minute: 0,
              ...(Platform.OS === 'android' && { channelId: 'mental-wellness' }),
            },
          });
          set({ dailyTherapistNotificationId: id });
        } catch (e) {
          console.warn('Schedule daily therapist notification failed', e);
        }
      },

      cancelDailyTherapistNotification: async () => {
        const { dailyTherapistNotificationId } = get();
        if (!dailyTherapistNotificationId) return;
        try {
          await Notifications.cancelScheduledNotificationAsync(dailyTherapistNotificationId);
          set({ dailyTherapistNotificationId: null });
        } catch (_) {}
      },

      updateMoodBasedNotifications: async (goodCount: number, badCount: number, dominantMood?: string) => {
        const { permissionGranted, settings } = get();
        if (!permissionGranted || !settings.enabled) return;
        const MIN_DAYS = 4;
        const dominantIsBadOrAwful = dominantMood === 'bad' || dominantMood === 'awful';
        const dominantIsGreatOrGood = dominantMood === 'great' || dominantMood === 'good';
        const showTherapist = dominantIsBadOrAwful && badCount >= MIN_DAYS;
        const showKeepItUp = dominantIsGreatOrGood && goodCount >= MIN_DAYS;
        try {
          if (showTherapist) {
            await get().scheduleDailyTherapistNotification();
          } else {
            await get().cancelDailyTherapistNotification();
            if (showKeepItUp) {
              const id = await Notifications.scheduleNotificationAsync({
                content: {
                  title: 'InnerEase',
                  body: goodMoodLeadingMessages[Math.floor(Math.random() * goodMoodLeadingMessages.length)],
                  data: { type: 'daily_encouraging' },
                  sound: 'default',
                  ...(Platform.OS === 'android' && { channelId: 'mental-wellness' }),
                },
                trigger: {
                  type: Notifications.SchedulableTriggerInputTypes.DAILY,
                  hour: 9,
                  minute: 0,
                  ...(Platform.OS === 'android' && { channelId: 'mental-wellness' }),
                },
              });
              set({ dailyTherapistNotificationId: id });
            }
          }
        } catch (e) {
          console.warn('updateMoodBasedNotifications failed', e);
        }
      },

      // Debug function to list all scheduled notifications
      getScheduledNotifications: async () => {
        try {
          const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
          console.log('=== SCHEDULED NOTIFICATIONS ===');
          console.log(`Total scheduled: ${scheduledNotifications.length}`);
          console.log(`Current time: ${new Date().toLocaleString()}`);
          
          scheduledNotifications.forEach((notification, index) => {
            const trigger = notification.trigger as any;
            console.log(`${index + 1}. ${notification.content.title}`);
            console.log(`   Body: ${notification.content.body}`);
            if (trigger.date) {
              console.log(`   Scheduled: ${new Date(trigger.date).toLocaleString()}`);
            } else if (trigger.hour !== undefined) {
              console.log(`   Time: ${trigger.hour}:${trigger.minute}`);
            }
            console.log(`   Repeats: ${trigger.repeats}`);
            console.log('---');
          });
          
          return scheduledNotifications;
        } catch (error) {
          console.error('Failed to get scheduled notifications:', error);
          return [];
        }
      },
    }),
    {
      name: 'innerease-notification-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        settings: state.settings,
        permissionGranted: state.permissionGranted,
        permissionStatus: state.permissionStatus,
        hasShownOnboarding: state.hasShownOnboarding,
        lastTherapistRecNotificationAt: state.lastTherapistRecNotificationAt,
        lastTherapistRecNotificationId: state.lastTherapistRecNotificationId,
        dailyTherapistNotificationId: state.dailyTherapistNotificationId,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.settings && !('interval' in state.settings)) {
          state.settings = {
            enabled: !!state.settings.enabled,
            interval: '2h',
          };
        }
      },
    }
  )
);
