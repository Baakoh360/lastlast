import React from 'react';
import { Stack } from 'expo-router';
import { Platform } from 'react-native';
import { useTheme } from '@/store/theme-store';

export default function SettingsLayout() {
    const { colors } = useTheme();

    return (
        <Stack
            screenOptions={{
                headerShown: false, // Hide headers for all screens by default
                headerTitle: '', // Remove any default title
                headerBackTitle: '', // Remove back button title
                headerShadowVisible: false,
                presentation: 'card',
                contentStyle: {
                    backgroundColor: colors.background,
                },
                headerStyle: {
                    backgroundColor: colors.background,
                },
                headerTintColor: colors.text.primary,
                headerTitleStyle: {
                    fontWeight: '600',
                    color: colors.text.primary,
                },
            }}
        >
            <Stack.Screen
                name="about"
                options={{
                    title: 'About',
                    headerShown: false, // Explicitly hide header for this screen
                    headerTitle: '', // Remove any title text
                }}
            />
            <Stack.Screen
                name="help"
                options={{
                    title: 'Help Center',
                    headerShown: false, // Explicitly hide header for this screen
                    headerTitle: '', // Remove any title text
                }}
            />
            <Stack.Screen
                name="privacy"
                options={{
                    title: 'Privacy Policy',
                    headerShown: false, // Explicitly hide header for this screen
                    headerTitle: '', // Remove any title text
                }}
            />
            <Stack.Screen
                name="terms"
                options={{
                    title: 'Terms of Service',
                    headerShown: false, // Explicitly hide header for this screen
                    headerTitle: '', // Remove any title text
                }}
            />
        </Stack>
    );
}