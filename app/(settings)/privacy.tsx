import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Card } from '@/components/Card';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useTheme } from '@/store/theme-store';

const P = { forest: '#1E4D3A', terra: '#B85C38', forestA06: '#1E4D3A0F', terraA10: '#B85C381A' };

export default function PrivacyPolicyScreen() {
    const { colors, isDarkMode } = useTheme();
    const lastUpdated = "September 21, 2025";

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['left', 'right', 'bottom']}>
            <StatusBar style={isDarkMode ? "light" : "dark"} />
            <ScreenHeader title="Privacy Policy" subtitle="Your data stays on your device" />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <Card style={[styles.introCard, { backgroundColor: colors.card }]}>
                    <Text style={[styles.introText, { color: colors.text.primary }]}>
                        InnerEase respects your privacy completely. We don't save any of your personal 
                        information on external databases or servers.
                    </Text>
                </Card>

                <Card style={[styles.sectionCard, { backgroundColor: colors.card }]}>
                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>Local Storage Only</Text>
                    <Text style={[styles.sectionContent, { color: colors.text.primary }]}>
                        All your data including journal entries, mood tracking, chat conversations, 
                        and personal settings are stored locally on your device using your device's 
                        secure storage. This means only you have access to your personal data.
                    </Text>
                </Card>

                <Card style={[styles.sectionCard, { backgroundColor: colors.card }]}>
                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>No External Servers</Text>
                    <Text style={[styles.sectionContent, { color: colors.text.primary }]}>
                        We don't upload, sync, or store any of your personal information on our servers 
                        or any third-party databases. Your privacy is protected by design.
                    </Text>
                </Card>

                <Card style={[styles.sectionCard, { backgroundColor: colors.card }]}>
                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>Full Control</Text>
                    <Text style={[styles.sectionContent, { color: colors.text.primary }]}>
                        You have complete control over your data. You can delete the app at any time 
                        and all your data will be removed from your device. No traces are left behind 
                        on external systems.
                    </Text>
                </Card>

                <View style={styles.footer}>
                    <Text style={[styles.footerText, { color: colors.text.secondary }]}>
                        Policy updated: {lastUpdated}
                    </Text>
                    <Text style={[styles.footerText, { color: colors.text.muted }]}>
                        For questions: baakohprince977@gmail.com
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 20, position: 'relative' },
    headerDeco1: { position: 'absolute', top: -20, right: -20, width: 140, height: 140, borderRadius: 70 },
    headerDeco2: { position: 'absolute', bottom: -25, left: -20, width: 90, height: 90, borderRadius: 45 },
    eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 },
    eyebrowDot: { width: 3, height: 16, borderRadius: 2 },
    eyebrowText: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
    title: {
        fontSize: 28,
        fontWeight: '800',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 16,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: { paddingHorizontal: 18, paddingBottom: 40 },
    introCard: {
        marginBottom: 18,
        padding: 20,
        borderRadius: 20,
        shadowColor: 'rgba(30,77,58,0.08)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 12,
        elevation: 3,
    },
    introText: {
        fontSize: 16,
        lineHeight: 24,
    },
    sectionCard: {
        marginBottom: 16,
        padding: 20,
        borderRadius: 20,
        shadowColor: 'rgba(30,77,58,0.08)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 12,
        elevation: 3,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 12,
    },
    sectionContent: {
        flex: 1,
        fontSize: 15,
        lineHeight: 22,
    },
    footer: { marginTop: 24, alignItems: 'center' },
    footerText: {
        fontSize: 13,
        marginBottom: 4,
        textAlign: 'center',
    },
});