import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Card } from '@/components/Card';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useTheme } from '@/store/theme-store';

const P = { forest: '#1E4D3A', terra: '#B85C38', forestA06: '#1E4D3A0F', terraA10: '#B85C381A' };

export default function TermsOfServiceScreen() {
    const { colors, isDarkMode } = useTheme();
    const lastUpdated = "September 21, 2025";

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['left', 'right', 'bottom']}>
            <StatusBar style={isDarkMode ? 'light' : 'dark'} />
            <ScreenHeader title="Terms of Service" subtitle={`Last updated: ${lastUpdated}`} />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <Card style={[styles.introCard, { backgroundColor: colors.card }]}>
                    <Text style={[styles.introText, { color: colors.text.primary }]}>
                        By using InnerEase, you agree to these simple terms of service. 
                        InnerEase is a personal mental wellness app designed to help you track your mood 
                        and connect with therapists.
                    </Text>
                </Card>

                <Card style={[styles.sectionCard, { backgroundColor: colors.card }]}>
                    <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>App Usage</Text>
                    <Text style={[styles.sectionContent, { color: colors.text.primary }]}>
                        Use InnerEase responsibly and for its intended purpose of mental wellness support. 
                        The app is provided as-is for your personal use only.
                    </Text>
                </Card>

                <Card style={[styles.sectionCard, { backgroundColor: colors.card }]}>
                    <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Your Data</Text>
                    <Text style={[styles.sectionContent, { color: colors.text.primary }]}>
                        All your data is stored locally on your device. We don't collect or store any 
                        personal information on external servers. You have full control over your data.
                    </Text>
                </Card>

                <Card style={[styles.contactCard, { backgroundColor: colors.card, borderColor: colors.primary }]}>
                    <Text style={[styles.contactTitle, { color: colors.text.primary }]}>Questions?</Text>
                    <Text style={[styles.contactContent, { color: colors.text.primary }]}>
                        If you have any questions about these terms, contact us:
                    </Text>
                    <Text style={[styles.contactEmail, { color: colors.primary }]}>baakohprince977@gmail.com</Text>
                    <Text style={[styles.contactEmail, { color: colors.primary }]}>+233 534048963</Text>
                </Card>

                <Text style={[styles.footer, { color: colors.text.muted }]}>
                    Terms effective as of {lastUpdated}
                </Text>
            </ScrollView>
        </SafeAreaView>
    );
}

// Consolidated styles - all styles in one StyleSheet
const styles = StyleSheet.create({
    // Container and layout styles
    container: {
        flex: 1,
    },
    header: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 20, position: 'relative' },
    headerDeco1: { position: 'absolute', top: -20, right: -20, width: 140, height: 140, borderRadius: 70 },
    headerDeco2: { position: 'absolute', bottom: -25, left: -20, width: 90, height: 90, borderRadius: 45 },
    eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 },
    eyebrowDot: { width: 3, height: 16, borderRadius: 2 },
    eyebrowText: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
    scrollView: {
        flex: 1,
    },
    scrollContent: { paddingHorizontal: 18, paddingBottom: 24 },

    introCard: { padding: 20, marginBottom: 18, borderRadius: 20, shadowColor: 'rgba(30,77,58,0.08)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 12, elevation: 3 },
    sectionCard: { padding: 20, marginBottom: 16, borderRadius: 20, shadowColor: 'rgba(30,77,58,0.08)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 12, elevation: 3 },
    contactCard: { padding: 20, marginBottom: 20, borderRadius: 20, borderWidth: 1, shadowColor: 'rgba(30,77,58,0.08)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 12, elevation: 3 },

    // Text styles
    title: {
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 4,
    },
    lastUpdated: {
        fontSize: 14,
    },
    introText: {
        fontSize: 16,
        lineHeight: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 12,
    },
    sectionContent: {
        fontSize: 15,
        lineHeight: 22,
        marginBottom: 10,
    },
    contactTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 12,
    },
    contactContent: {
        fontSize: 15,
        lineHeight: 22,
        marginBottom: 12,
    },
    contactEmail: {
        fontSize: 15,
        fontWeight: '500',
        marginBottom: 12,
    },
    footer: {
        fontSize: 12,
        textAlign: 'center',
        lineHeight: 18,
        marginBottom: 16,
    },
});