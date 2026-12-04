import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, shadow, spacing } from '../theme/theme';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  icon?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  color?: 'primary' | 'success' | 'warning' | 'danger';
  disabled?: boolean;
}

export default function PrimaryButton({
  label,
  onPress,
  icon,
  style,
  textStyle,
  color = 'primary',
  disabled = false,
}: PrimaryButtonProps) {
  const colorMap = {
    primary: colors.primary,
    success: colors.success,
    warning: colors.warning,
    danger: colors.danger,
  };

  const buttonColor = colorMap[color];

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { backgroundColor: buttonColor, opacity: disabled ? 0.5 : 1 },
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
    >
      {icon && (
        <MaterialCommunityIcons
          name={icon as any}
          size={18}
          color={colors.white}
          style={styles.icon}
        />
      )}
      <Text style={[styles.buttonText, textStyle]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    ...shadow.card,
  },
  icon: {
    marginRight: spacing.sm,
  },
  buttonText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
});
