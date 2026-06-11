import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { DailyQuote } from '@/lib/daily-quotes';
import { useTheme } from '@/store/theme-store';

interface DailyQuoteModalProps {
  visible: boolean;
  quote: DailyQuote;
  onClose: () => void;
}

export function DailyQuoteModal({ visible, quote, onClose }: DailyQuoteModalProps) {
  const { colors, isDarkMode } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <LinearGradient
            colors={isDarkMode ? ['#1A4A34', '#2D6B52'] : ['#1E4D3A', '#3E8A6A']}
            style={styles.gradient}
          >
            <Text style={styles.badge}>Daily inspiration</Text>
            <Text style={styles.quote}>"{quote.text}"</Text>
            <Text style={styles.author}>— {quote.author}</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.9}>
              <Text style={[styles.closeText, { color: colors.primary }]}>Continue</Text>
            </TouchableOpacity>
          </LinearGradient>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  sheet: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  gradient: {
    padding: 28,
    alignItems: 'center',
  },
  badge: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 16,
  },
  quote: {
    color: '#FFFFFF',
    fontSize: 18,
    lineHeight: 28,
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: 12,
  },
  author: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    marginBottom: 24,
  },
  closeBtn: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
