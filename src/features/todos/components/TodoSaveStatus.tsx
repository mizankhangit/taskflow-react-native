import { useMemo } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  SPACING,
  type ThemeColors,
} from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

import type {
  SaveStatus,
} from '../types/todo.types';

interface TodoSaveStatusProps {
  status: SaveStatus;
  onRetry: () => void;
}

export default function TodoSaveStatus({
  status,
  onRetry,
}: TodoSaveStatusProps) {
  const { colors: COLORS } = useAppTheme();

  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );

  if (status === 'idle') return null;

  return (
    <View style={styles.container}>
      {status === 'saving' && (
        <>
          <ActivityIndicator
            size="small"
            color={COLORS.primary}
          />

          <Text style={styles.text}>
            Saving changes...
          </Text>
        </>
      )}

      {status === 'saved' && (
        <>
          <Ionicons
            name="checkmark-circle-outline"
            size={20}
            color={COLORS.success}
          />

          <Text style={styles.text}>
            All changes saved on device
          </Text>
        </>
      )}

      {status === 'error' && (
        <>
          <Ionicons
            name="alert-circle-outline"
            size={20}
            color={COLORS.danger}
          />

          <Text style={styles.error}>
            Failed to save changes
          </Text>

          <Pressable
            onPress={onRetry}
            accessibilityRole="button"
            accessibilityLabel="Retry saving tasks"
            hitSlop={8}
          >
            <Text style={styles.retry}>
              Retry
            </Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const createStyles = (COLORS: ThemeColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.sm,
    },

    text: {
      flex: 1,
      fontSize: 13,
      color: COLORS.textSecondary,
    },

    error: {
      flex: 1,
      fontSize: 13,
      color: COLORS.danger,
    },

    retry: {
      fontSize: 14,
      fontWeight: '600',
      color: COLORS.primary,
      paddingVertical: SPACING.md,
    },
  });