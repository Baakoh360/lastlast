import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Card } from '@/components/Card';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useTheme } from '@/store/theme-store';

const P = { forest: '#1E4D3A', terra: '#B85C38', forestA06: '#1E4D3A0F', terraA10: '#B85C381A' };

export default function AboutScreen() {
    const { colors, isDarkMode } = useTheme();

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['left', 'right', 'bottom']}>
            <StatusBar style={isDarkMode ? "light" : "dark"} />
            <ScreenHeader title="About InnerEase" subtitle="App information" />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <Card style={styles.logoCard}>
                    <View style={styles.logoContainer}>
                        <View style={[styles.logo, { backgroundColor: colors.primary }]}>
                            <Text style={styles.logoText}>IE</Text>
                        </View>
                        <Text style={[styles.appName, { color: colors.text.primary }]}>InnerEase</Text>
                        <Text style={[styles.version, { color: colors.text.secondary }]}>Version 1.0.0</Text>
                    </View>
                </Card>

                <Card style={styles.descriptionCard}>
                    <Text style={[styles.description, { color: colors.text.primary }]}>
                        InnerEase is your personal mental wellness companion designed to help you 
                        track your mood, connect with therapists, and maintain better mental health.
                    </Text>
                    <Text style={[styles.description, styles.mutedText, { color: colors.text.secondary }]}>
                        The therapists you meet in-app are virtual wellness guides—carefully crafted personas that deliver evidence-based support while keeping your privacy protected.
                    </Text>
                </Card>

                <Card style={styles.developerCard}>
                    <Text style={[styles.developerTitle, { color: colors.text.primary }]}>Developer</Text>
                    <Text style={[styles.developerText, { color: colors.text.primary }]}>
                        Developed by Nana Baako Tech Studios
                    </Text>
                    <Text style={[styles.ownerText, { color: colors.text.secondary }]}>
                        Owned by Prince Baakoh
                    </Text>
                </Card>

                <Card style={styles.privacyCard}>
                    <Text style={[styles.privacyTitle, { color: colors.text.primary }]}>Your Privacy</Text>
                    <Text style={[styles.privacyText, { color: colors.text.primary }]}>
                        We don't save any of your information on external databases. 
                        Everything is stored locally on your device, giving you full 
                        control and privacy over your personal data.
                    </Text>
                </Card>

                <Card style={styles.contactCard}>
                    <Text style={[styles.contactTitle, { color: colors.text.primary }]}>Contact Us</Text>
                    <Text style={[styles.contactText, { color: colors.text.secondary }]}>
                        For support or inquiries, reach out to us:
                    </Text>
                    <Text style={[styles.contactPhone, { color: colors.primary }]}>+233 534048963</Text>
                    <Text style={[styles.contactEmail, { color: colors.primary }]}>baakohprince977@gmail.com</Text>
                </Card>

                <Text style={[styles.copyright, { color: colors.text.muted }]}>
                    © 2025 Nana Baako Tech Studios. All rights reserved.
                </Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 24, position: 'relative' },
    headerDeco1: { position: 'absolute', top: -20, right: -20, width: 140, height: 140, borderRadius: 70 },
    headerDeco2: { position: 'absolute', bottom: -25, left: -20, width: 90, height: 90, borderRadius: 45 },
    eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 },
    eyebrowDot: { width: 3, height: 16, borderRadius: 2 },
    eyebrowText: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
    title: {
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 8,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: { paddingHorizontal: 18, paddingBottom: 24 },
    logoCard: { marginBottom: 18, alignItems: 'center', paddingVertical: 32, borderRadius: 20, shadowColor: 'rgba(30,77,58,0.08)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 12, elevation: 3 },
    logoContainer: {
        alignItems: 'center',
    },
    logo: {
        width: 80,
        height: 80,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    logoText: {
        fontSize: 32,
        fontWeight: '700',
        color: 'white',
    },
    appName: {
        fontSize: 28,
        fontWeight: '700',
        marginBottom: 4,
    },
    version: {
        fontSize: 16,
    },
    descriptionCard: { marginBottom: 18, padding: 20, borderRadius: 20, shadowColor: 'rgba(30,77,58,0.08)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 12, elevation: 3 },
    description: {
        fontSize: 16,
        lineHeight: 24,
        textAlign: 'center',
    },
    mutedText: {
        marginTop: 12,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 16,
        marginLeft: 4,
    },
    developerCard: { marginBottom: 18, padding: 20, borderRadius: 20, shadowColor: 'rgba(30,77,58,0.08)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 12, elevation: 3 },
    developerTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 8,
    },
    developerText: {
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 4,
    },
    ownerText: {
        fontSize: 14,
    },
    privacyCard: { marginBottom: 18, padding: 20, borderRadius: 20, shadowColor: 'rgba(30,77,58,0.08)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 12, elevation: 3 },
    privacyTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 12,
    },
    privacyText: {
        fontSize: 16,
        lineHeight: 24,
    },
    contactCard: { marginBottom: 18, padding: 20, alignItems: 'center', borderRadius: 20, shadowColor: 'rgba(30,77,58,0.08)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 12, elevation: 3 },
    contactTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 8,
    },
    contactText: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 12,
    },
    contactPhone: {
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 4,
    },
    contactEmail: {
        fontSize: 16,
        fontWeight: '500',
    },
    copyright: {
        fontSize: 12,
        textAlign: 'center',
        marginBottom: 16,
    },
});