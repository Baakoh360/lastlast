import { useEffect } from 'react';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { bootstrapNotifications } from '@/lib/notifications-setup';
import {
  Home,
  Users,
  BookOpen,
  Library,
  Settings,
} from 'lucide-react-native';
import { useTheme } from '@/store/theme-store';

const FOREST = '#1E4D3A';

export default function TabLayout() {
  const { colors, isDarkMode } = useTheme();

  useEffect(() => {
    bootstrapNotifications({ requestIfNeeded: true }).catch((err) => {
      console.warn('Notification bootstrap failed:', err);
    });
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: FOREST,
        tabBarInactiveTintColor: isDarkMode ? '#7A9A8E' : '#8FA89E',
        tabBarStyle: {
          backgroundColor: isDarkMode ? '#111B15' : '#FFFEFB',
          borderTopColor: isDarkMode ? 'rgba(62,138,106,0.2)' : 'rgba(30,77,58,0.1)',
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="therapists"
        options={{
          title: 'Therapists',
          tabBarIcon: ({ color, size }) => <Users size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: 'Journal',
          tabBarIcon: ({ color, size }) => <BookOpen size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="resources"
        options={{
          title: 'Resources',
          tabBarIcon: ({ color, size }) => <Library size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => <Settings size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
