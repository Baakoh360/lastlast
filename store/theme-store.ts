// store/theme-store.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export interface ThemeColors {
    background: string;
    card: string;
    border: string;
    primary: string;
    secondary: string;
    success: string;
    shadow: string;
    text: {
        primary: string;
        secondary: string;
        muted: string;
    };
    button: {
        primary: string;
        secondary: string;
        danger: string;
        success: string;
    };
    status: {
        success: string;
        warning: string;
        error: string;
        info: string;
    };
    mood: {
        great: string;
        good: string;
        okay: string;
        bad: string;
        awful: string;
    };
}

export const lightTheme: ThemeColors = {
    background: '#FAF7F2', // Cream - matches screens
    card: '#F0F5F2', // Soft sage - harmonizes with forest palette
    border: '#E5E7E0', // Soft border
    primary: '#1E4D3A', // Forest - main brand color
    secondary: '#B85C38', // Terra - accent color
    success: '#1E4D3A', // Forest for success states
    shadow: 'rgba(30, 77, 58, 0.15)', // Forest shadow
    text: {
        primary: '#1F2937', // Very dark gray for primary text
        secondary: '#6B7280', // Medium gray for secondary text
        muted: '#9CA3AF', // Light gray for muted text
    },
    button: {
        primary: '#1E4D3A', // Forest
        secondary: '#B85C38', // Terra
        danger: '#EF4444', // Bright red
        success: '#10B981', // Green for success buttons
    },
    status: {
        success: '#10B981', // Green for success states
        warning: '#F59E0B', // Orange for warnings
        error: '#EF4444', // Red for errors
        info: '#3B82F6', // Blue for info
    },
    mood: {
        great: '#10B981', // Bright green
        good: '#3B82F6', // Bright blue
        okay: '#F59E0B', // Bright yellow
        bad: '#F97316', // Bright orange
        awful: '#EF4444', // Bright red
    },
};

/** Deeper light theme for Android so colors show well on bright screens */
export const lightThemeAndroid: ThemeColors = {
    background: '#F5F2EB', // Deeper cream
    card: '#E8F0EC', // Soft sage cards - stands out on bright screens
    border: '#D9DAD4', // More visible border
    primary: '#1A4232', // Deeper forest
    secondary: '#A04F2E', // Deeper terra
    success: '#1A4232', // Deeper forest
    shadow: 'rgba(30, 77, 58, 0.22)',
    text: {
        primary: '#111827', // Darker for contrast
        secondary: '#4B5563', // Deeper gray
        muted: '#6B7280', // Less muted
    },
    button: {
        primary: '#1A4232', // Deeper forest
        secondary: '#A04F2E', // Deeper terra
        danger: '#DC2626', // Deeper red
        success: '#059669', // Deeper green
    },
    status: {
        success: '#059669',
        warning: '#D97706', // Deeper orange
        error: '#DC2626',
        info: '#2563EB', // Deeper blue
    },
    mood: {
        great: '#059669', // Deeper green
        good: '#2563EB', // Deeper blue
        okay: '#D97706', // Deeper amber
        bad: '#EA580C', // Deeper orange
        awful: '#DC2626', // Deeper red
    },
};

export const darkTheme: ThemeColors = {
    background: '#131D18', // Dark forest bg - matches screens
    card: '#1A2B23', // Dark card - matches screens
    border: '#2A3D34', // Dark border
    primary: '#3D7A5C', // Lighter forest for dark theme
    secondary: '#C96B45', // Lighter terra for dark theme
    success: '#3D7A5C', // Forest for success
    shadow: 'rgba(30, 77, 58, 0.25)', // Forest shadow for dark theme
    text: {
        primary: '#F9FAFB', // Almost white for primary text
        secondary: '#D1D5DB', // Light gray for secondary text
        muted: '#9CA3AF', // Medium gray for muted text
    },
    button: {
        primary: '#3D7A5C', // Lighter forest
        secondary: '#C96B45', // Lighter terra
        danger: '#F87171', // Bright red
        success: '#34D399', // Brighter green for success buttons
    },
    status: {
        success: '#34D399', // Brighter green for success states
        warning: '#FBBF24', // Brighter orange for warnings
        error: '#F87171', // Brighter red for errors
        info: '#60A5FA', // Brighter blue for info
    },
    mood: {
        great: '#34D399', // Bright green
        good: '#60A5FA', // Bright blue
        okay: '#FBBF24', // Bright yellow
        bad: '#FB923C', // Bright orange
        awful: '#F87171', // Bright red
    },
};

interface ThemeStore {
    isDarkMode: boolean;
    colors: ThemeColors;
    toggleDarkMode: () => void;
    setDarkMode: (enabled: boolean) => void;
}

const getLightTheme = () =>
    Platform.OS === 'android' ? lightThemeAndroid : lightTheme;

export const useThemeStore = create<ThemeStore>()(
    persist(
        (set, get) => ({
            isDarkMode: false,
            colors: getLightTheme(),
            toggleDarkMode: () => {
                const newIsDarkMode = !get().isDarkMode;
                set({
                    isDarkMode: newIsDarkMode,
                    colors: newIsDarkMode ? darkTheme : getLightTheme(),
                });
            },
            setDarkMode: (enabled: boolean) => {
                set({
                    isDarkMode: enabled,
                    colors: enabled ? darkTheme : getLightTheme(),
                });
            },
        }),
        {
            name: 'theme-storage',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({ isDarkMode: state.isDarkMode }),
            onRehydrateStorage: () => (state) => {
                if (state) {
                    state.colors = state.isDarkMode ? darkTheme : getLightTheme();
                }
            },
        }
    )
);

/** Returns theme colors (use store so deep Android theme is applied everywhere). */
export function useTheme() {
  const isDarkMode = useThemeStore((s) => s.isDarkMode);
  const colors = useThemeStore((s) => s.colors);
  const toggleDarkMode = useThemeStore((s) => s.toggleDarkMode);
  const setDarkMode = useThemeStore((s) => s.setDarkMode);
  // Guard: on first launch/rehydration colors can be undefined on Android release
  const safeColors = colors ?? getLightTheme();
  return { colors: safeColors, isDarkMode, toggleDarkMode, setDarkMode };
}