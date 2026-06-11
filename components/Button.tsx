import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useTheme } from '@/store/theme-store';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';
type ButtonSize = 'small' | 'medium' | 'large';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  isLoading = false,
  disabled = false,
  style,
  textStyle,
}: ButtonProps) {
  const { colors } = useTheme();

  const bg =
    variant === 'outline'
      ? 'transparent'
      : variant === 'secondary'
        ? colors.button.secondary
        : variant === 'danger'
          ? colors.button.danger
          : colors.button.primary;

  const borderColor =
    variant === 'outline' ? colors.primary : 'transparent';

  const textColor =
    variant === 'outline' ? colors.primary : '#FFFFFF';

  const paddingVertical = size === 'large' ? 16 : size === 'small' ? 10 : 14;
  const fontSize = size === 'large' ? 17 : size === 'small' ? 14 : 16;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || isLoading}
      activeOpacity={0.85}
      style={[
        styles.base,
        {
          backgroundColor: bg,
          borderColor,
          paddingVertical,
          opacity: disabled ? 0.55 : 1,
        },
        style,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.title, { color: textColor, fontSize }, textStyle]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
