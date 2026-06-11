import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Card } from '@/components/Card';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useTheme } from '@/store/theme-store';

const P = { forest: '#1E4D3A', terra: '#B85C38', forestA06: '#1E4D3A0F', terraA10: '#B85C381A' };
import {
    ChevronRight,
    MessageCircle,
    Mail,
    Phone,
    Book,
    Settings,
    User,
    CreditCard,
    Shield,
    Smartphone
} from 'lucide-react-native';

export default function HelpCenterScreen() {
    const { colors, isDarkMode } = useTheme();

    const handleContactSupport = (method: string) => {
        switch (method) {
            case 'email':
                Linking.openURL('mailto:baakohprince977@gmail.com');
                break;
            case 'phone':
                Linking.openURL('tel:+233534048963');
                break;
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['left', 'right', 'bottom']}>
            <StatusBar style={isDarkMode ? "light" : "dark"} />
            <ScreenHeader title="Help Center" subtitle="Contact support" />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <Card style={styles.contactCard}>
                    <Text style={[styles.contactTitle, { color: colors.text.primary }]}>Contact Support</Text>
                    <Text style={[styles.contactDescription, { color: colors.text.secondary }]}>
                        For any questions, support, or issues with the InnerEase app, 
                        please contact us using the information below:
                    </Text>

                    <TouchableOpacity
                        style={styles.contactMethod}
                        onPress={() => handleContactSupport('phone')}
                    >
                        <Phone size={24} color={colors.primary} />
                        <View style={styles.contactMethodText}>
                            <Text style={[styles.contactMethodTitle, { color: colors.text.primary }]}>Phone</Text>
                            <Text style={[styles.contactMethodValue, { color: colors.primary }]}>+233 534048963</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.contactMethod}
                        onPress={() => handleContactSupport('email')}
                    >
                        <Mail size={24} color={colors.primary} />
                        <View style={styles.contactMethodText}>
                            <Text style={[styles.contactMethodTitle, { color: colors.text.primary }]}>Email</Text>
                            <Text style={[styles.contactMethodValue, { color: colors.primary }]}>baakohprince977@gmail.com</Text>
                        </View>
                    </TouchableOpacity>
                </Card>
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
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 16,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: { paddingHorizontal: 18, paddingBottom: 24 },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 12,
        marginLeft: 4,
    },
    contactCard: { padding: 20, marginBottom: 20, borderRadius: 20, shadowColor: 'rgba(30,77,58,0.08)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 12, elevation: 3 },
    contactTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 12,
    },
    contactDescription: {
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 20,
    },
    contactMethod: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        marginBottom: 8,
    },
    contactMethodText: {
        marginLeft: 16,
        flex: 1,
    },
    contactMethodTitle: {
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 2,
    },
    contactMethodValue: {
        fontSize: 16,
        fontWeight: '600',
    },
});