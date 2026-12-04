import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme/theme';

interface SecondaryButtonProps {
  label: string;
  onPress: () => void;
  icon?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  color?: 'primary' | 'danger';
  disabled?: boolean;
}

export default function SecondaryButton({
  label,
  onPress,
  icon,
  style,
  textStyle,
  color = 'primary',
  disabled = false,
}: SecondaryButtonProps) {
  const colorMap = {
    primary: colors.primary,
    danger: colors.danger,
  };

  const buttonColor = colorMap[color];

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { borderColor: buttonColor, opacity: disabled ? 0.5 : 1 },
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      {icon && (
        <MaterialCommunityIcons
          name={icon as any}
          size={18}
          color={buttonColor}
          style={styles.icon}
        />
      )}
      <Text style={[styles.buttonText, { color: buttonColor }, textStyle]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    backgroundColor: colors.surface,
  },
  icon: {
    marginRight: spacing.sm,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
});
