
import { useMemo } from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { SafeAreaView } from
  'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import { useShallow } from
  'zustand/react/shallow';

import { useTodoStore } from
  '@/features/todos/stores/todo.store';

import { getTodoStats } from
  '@/features/todos/utils/todo.utils';

import {
  useTodoFilter,
} from '@/features/todos/hooks/useTodoFilter';

import TodoProgress from
  '@/features/todos/components/TodoProgress';

import TodoReady from
  '@/features/todos/components/TodoReady';

import {
  SPACING,
  RADIUS,
  type ThemeColors,
} from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

interface StatCardProps {
  title: string;
  value: number;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

function StatCard({
  title,
  value,
  icon,
  color,
}: StatCardProps) {
  const { colors: COLORS } = useAppTheme();

  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );

  return (
    <View style={styles.statCard}>
      <View style={styles.iconWrapper}>
        <Ionicons
          name={icon}
          size={26}
          color={color}
        />
      </View>

      <Text style={styles.statLabel}>
        {title}
      </Text>

      <Text style={styles.statValue}>
        {value}
      </Text>
    </View>
  );
}

export default function StatisticsScreen() {
  const { colors: COLORS } = useAppTheme();

  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );

  const {
    total,
    completed,
    pending,
  } = useTodoStore(
    useShallow(state => {
      const stats = getTodoStats(state.todos);

      return {
        total: stats.total,
        completed: stats.completed,
        pending: stats.pending,
      };
    })
  );

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}
    >
      <TodoReady>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.heading}>
            Statistics
          </Text>

          <Text style={styles.subtitle}>
            Track your overall productivity
          </Text>

          <TodoProgress
            total={total}
            completed={completed}
          />

          <StatCard
            title="Total tasks"
            value={total}
            icon="clipboard-outline"
            color={COLORS.primary}
          />

          <StatCard
            title="Completed tasks"
            value={completed}
            icon="checkmark-circle-outline"
            color={COLORS.success}
          />

          <StatCard
            title="Pending tasks"
            value={pending}
            icon="time-outline"
            color={COLORS.warning}
          />

          <View style={styles.insight}>
            <Text style={styles.insightTitle}>
              Your productivity
            </Text>

            <Text style={styles.subtitle}>
              {total === 0
                ? 'Add your first task to see statistics.'
                : pending === 0
                ? 'Great work! All tasks are completed.'
                : `You have ${pending} pending tasks.`}
            </Text>
          </View>
        </ScrollView>
      </TodoReady>
    </SafeAreaView>
  );
}

const createStyles = (COLORS: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: COLORS.background,
    },

    content: {
      padding: SPACING.xl,
      gap: SPACING.lg,
      width: '100%',
      maxWidth: 600,
      alignSelf: 'center',
    },

    heading: {
      fontSize: 32,
      fontWeight: 'bold',
      color: COLORS.text,
    },

    subtitle: {
      fontSize: 14,
      color: COLORS.textSecondary,
      lineHeight: 22,
    },

    statCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: COLORS.surface,
      padding: SPACING.lg,
      borderRadius: RADIUS.lg,
      gap: SPACING.md,
    },

    iconWrapper: {
      padding: SPACING.md,
      borderRadius: RADIUS.md,
      backgroundColor: COLORS.primaryLight,
    },

    statLabel: {
      flex: 1,
      color: COLORS.text,
      fontSize: 16,
      fontWeight: '500',
    },

    statValue: {
      fontSize: 24,
      fontWeight: 'bold',
      color: COLORS.text,
    },

    insight: {
      backgroundColor: COLORS.primaryLight,
      padding: SPACING.xl,
      borderRadius: RADIUS.lg,
      gap: SPACING.sm,
    },

    insightTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: COLORS.text,
    },
  });
