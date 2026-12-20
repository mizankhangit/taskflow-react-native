import { useMemo } from 'react';

import {
  View,
  Pressable,
  Text,
  StyleSheet,
} from 'react-native';

import type {
  TodoFilterType,
} from '../types/todo.types';

import {
  SPACING,
  RADIUS,
  type ThemeColors,
} from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

interface TodoFilterProps {
  value: TodoFilterType;
  onChange: (value: TodoFilterType) => void;
}

const FILTERS: {
  label: string;
  value: TodoFilterType;
}[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Completed', value: 'completed' },
];

export default function TodoFilter({
  value,
  onChange,
}: TodoFilterProps) {
  const { colors: COLORS } = useAppTheme();

  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );

  return (
    <View style={styles.container}>
      {FILTERS.map(filter => {
        const isActive = value === filter.value;

        return (
          <Pressable
            key={filter.value}
            onPress={() => onChange(filter.value)}
            accessibilityRole="button"
            accessibilityState={{
              selected: isActive,
            }}
            style={[
              styles.button,
              isActive && styles.activeButton,
            ]}
          >
            <Text
              style={[
                styles.text,
                isActive && styles.activeText,
              ]}
            >
              {filter.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const createStyles = (COLORS: ThemeColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: SPACING.sm,
    },

    button: {
      flexGrow: 1,
      minHeight: 44,
      paddingVertical: SPACING.md,
      paddingHorizontal: SPACING.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: COLORS.primaryLight,
      borderRadius: RADIUS.full,
    },

    activeButton: {
      backgroundColor: COLORS.primary,
    },

    text: {
      color: COLORS.primary,
      fontSize: 14,
      fontWeight: '500',
    },

    activeText: {
      color: COLORS.onPrimary,
    },
  });