import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useTheme } from '@/store/theme-store';
import {
  cleanupNetworkMonitoring,
  initializeNetworkMonitoring,
} from '@/store/network-store';
import { configureNotificationHandler } from '@/lib/notification-channel';

export default function RootLayout() {
  const { isDarkMode, colors } = useTheme();

  useEffect(() => {
    configureNotificationHandler();
    const unsubscribe = initializeNetworkMonitoring();
    return () => {
      unsubscribe?.();
      cleanupNetworkMonitoring();
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="(splash)" />
          <Stack.Screen name="(onboarding)" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(settings)" />
          <Stack.Screen name="journal" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="therapist" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="resource" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="chat" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="crisis" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="wellness" options={{ animation: 'slide_from_right' }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
