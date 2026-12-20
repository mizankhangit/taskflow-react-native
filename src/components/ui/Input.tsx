import { useMemo } from 'react';

import {
  View,
  Text,
  TextInput,
  TextInputProps,
  StyleSheet,
} from 'react-native';

import {
  RADIUS,
  SPACING,
  type ThemeColors,
} from '@/constants/theme';

import { useAppTheme } from '@/hooks/useAppTheme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export default function Input({
  label,
  error,
  style,
  ...props
}: InputProps) {
  const { colors: COLORS } = useAppTheme();

  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );

  return (
    <View style={styles.container}>
      {label && (
        <Text style={styles.label}>{label}</Text>
      )}

      <TextInput
        {...props}
        accessibilityLabel={
          props.accessibilityLabel ?? label
        }
        placeholderTextColor={COLORS.textMuted}
        style={[
          styles.input,
          style,
          error ? styles.errorInput : undefined,
        ]}
      />

      {error && (
        <Text
          style={styles.errorText}
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      )}
    </View>
  );
}

const createStyles = (COLORS: ThemeColors) =>
  StyleSheet.create({
    container: {
      gap: SPACING.sm,
    },

    label: {
      fontSize: 14,
      fontWeight: '600',
      color: COLORS.text,
    },

    input: {
      minHeight: 48,
      borderWidth: 1,
      borderColor: COLORS.border,
      borderRadius: RADIUS.md,
      paddingHorizontal: SPACING.lg,
      paddingVertical: SPACING.md,
      backgroundColor: COLORS.surface,
      color: COLORS.text,
      fontSize: 16,
    },

    errorInput: {
      borderColor: COLORS.danger,
    },

    errorText: {
      color: COLORS.danger,
      fontSize: 12,
    },
  });