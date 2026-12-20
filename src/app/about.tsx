import { useMemo } from 'react';

import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { SafeAreaView } from
  'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import {
  SPACING,
  RADIUS,
  type ThemeColors,
} from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

export default function AboutScreen() {
  const { colors: COLORS } = useAppTheme();

  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );

  return (
    <SafeAreaView
      style={styles.container}
      edges={['bottom', 'left', 'right']}
    >
      <View style={styles.logo}>
        <Ionicons
          name="checkbox-outline"
          size={56}
          color={COLORS.onPrimary}
        />
      </View>

      <Text style={styles.title}>
        TaskFlow
      </Text>

      <Text style={styles.description}>
        A simple offline Todo application to
        organize your daily tasks.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Technology Stack
        </Text>

        <Text style={styles.description}>
          React Native
        </Text>

        <Text style={styles.description}>
          Expo & Expo Router
        </Text>

        <Text style={styles.description}>
          TypeScript
        </Text>

        <Text style={styles.description}>
          AsyncStorage
        </Text>

        <Text style={styles.description}>
          React Context & useReducer
        </Text>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (COLORS: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      backgroundColor: COLORS.background,
      padding: SPACING.xl,
      gap: SPACING.lg,
    },

    logo: {
      backgroundColor: COLORS.primary,
      padding: SPACING.xl,
      borderRadius: RADIUS.xl,
      marginTop: SPACING.xxl,
    },

    title: {
      fontSize: 32,
      fontWeight: 'bold',
      color: COLORS.text,
    },

    description: {
      fontSize: 15,
      color: COLORS.textSecondary,
      textAlign: 'center',
      lineHeight: 24,
    },

    card: {
      width: '100%',
      maxWidth: 500,
      padding: SPACING.xl,
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.xl,
      gap: SPACING.sm,
    },

    cardTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: COLORS.text,
      textAlign: 'center',
      marginBottom: SPACING.md,
    },
  });