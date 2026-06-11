import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { Phone, ChevronRight } from 'lucide-react-native';

interface EmergencyButtonProps {
  style?: ViewStyle;
  variant?: 'solid' | 'outline';
  label?: string;
}

export function EmergencyButton({
  style,
  variant = 'solid',
  label = 'View crisis helplines',
}: EmergencyButtonProps) {
  const router = useRouter();

  const isSolid = variant === 'solid';

  return (
    <TouchableOpacity
      style={[
        styles.btn,
        isSolid ? styles.btnSolid : styles.btnOutline,
        style,
      ]}
      onPress={() => router.push('/crisis')}
      activeOpacity={0.88}
    >
      <Phone size={16} color={isSolid ? '#FFFFFF' : '#B33A3A'} strokeWidth={2.5} />
      <Text style={[styles.text, !isSolid && styles.textOutline]}>{label}</Text>
      <ChevronRight size={16} color={isSolid ? 'rgba(255,255,255,0.85)' : '#B33A3A'} strokeWidth={2.5} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 14,
  },
  btnSolid: {
    backgroundColor: '#B33A3A',
  },
  btnOutline: {
    backgroundColor: 'rgba(179,58,58,0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(179,58,58,0.35)',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    flex: 1,
  },
  textOutline: {
    color: '#B33A3A',
  },
});
