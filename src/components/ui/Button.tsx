
import { useMemo } from 'react';

import {
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  RADIUS,
  SPACING,
  type ThemeColors,
} from '@/constants/theme';

import { useAppTheme } from '@/hooks/useAppTheme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'outline' | 'danger';
  icon?: keyof typeof Ionicons.glyphMap;
}

export default function Button({
  title,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  icon,
}: ButtonProps) {
  const { colors: COLORS } = useAppTheme();

  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );

  const textColor =
    variant === 'outline'
      ? COLORS.primary
      : variant === 'danger'
      ? COLORS.onDanger
      : COLORS.onPrimary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{
        disabled: disabled || loading,
        busy: loading,
      }}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        (pressed || disabled || loading) &&
          styles.inactive,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {icon && (
            <Ionicons
              name={icon}
              size={20}
              color={textColor}
            />
          )}

          <Text
            style={[
              styles.text,
              { color: textColor },
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const createStyles = (COLORS: ThemeColors) =>
  StyleSheet.create({
    button: {
      minHeight: 48,
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.md,
      borderRadius: RADIUS.md,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: SPACING.sm,
    },

    primary: {
      backgroundColor: COLORS.primary,
    },

    outline: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: COLORS.primary,
    },

    danger: {
      backgroundColor: COLORS.dangerSolid,
    },

    text: {
      fontSize: 16,
      fontWeight: '600',
    },

    inactive: {
      opacity: 0.5,
    },
  });
