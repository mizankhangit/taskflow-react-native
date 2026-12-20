import { useMemo } from 'react';

import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import {
  SPACING,
  RADIUS,
  type ThemeColors,
} from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

interface TodoProgressProps {
  total: number;
  completed: number;
}

export default function TodoProgress({
  total,
  completed,
}: TodoProgressProps) {
  const { colors: COLORS } = useAppTheme();

  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );

  const percentage =
    total > 0
      ? Math.round((completed / total) * 100)
      : 0;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        Task progress
      </Text>

      <Text style={styles.percentage}>
        {percentage}%
      </Text>

      <Text style={styles.description}>
        {completed} of {total} tasks completed
      </Text>

      <View
        style={styles.progressTrack}
        accessibilityRole="progressbar"
        accessibilityValue={{
          min: 0,
          max: 100,
          now: percentage,
        }}
      >
        <View
          style={[
            styles.progressFill,
            { width: `${percentage}%` },
          ]}
        />
      </View>
    </View>
  );
}

const createStyles = (COLORS: ThemeColors) =>
  StyleSheet.create({
    container: {
      backgroundColor: COLORS.progressBackground,
      padding: SPACING.xl,
      borderRadius: RADIUS.xl,
      gap: SPACING.sm,
    },

    label: {
      fontSize: 14,
      color: COLORS.onProgress,
      opacity: 0.85,
    },

    percentage: {
      fontSize: 36,
      fontWeight: 'bold',
      color: COLORS.onProgress,
    },

    description: {
      fontSize: 14,
      color: COLORS.onProgress,
      opacity: 0.85,
    },

    progressTrack: {
      height: 8,
      backgroundColor: 'rgba(255,255,255,0.25)',
      borderRadius: RADIUS.full,
      overflow: 'hidden',
      marginTop: SPACING.sm,
    },

    progressFill: {
      height: '100%',
      backgroundColor: COLORS.onProgress,
      borderRadius: RADIUS.full,
    },
  });