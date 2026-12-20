import { useMemo, type ReactNode } from 'react';

import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import Button from '@/components/ui/Button';

import {
  SPACING,
  type ThemeColors,
} from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useTodoStore } from '../stores/todo.store';



interface TodoReadyProps {
  children: ReactNode;
}

export default function TodoReady({ children }: TodoReadyProps) {
  const { colors: COLORS } = useAppTheme();

  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );

  const loadStatus = useTodoStore(
  state => state.loadStatus
);

const retryLoad = useTodoStore(
  state => state.retryLoad
);
  if (loadStatus === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />

        <Text style={styles.description}>
          Loading your tasks...
        </Text>
      </View>
    );
  }

  if (loadStatus === 'error') {
    return (
      <View style={styles.center}>
        <Ionicons
          name="alert-circle-outline"
          color={COLORS.danger}
          size={48}
        />

        <Text style={styles.title}>
          Unable to load tasks
        </Text>

        <Text style={styles.description}>
          Please try again.
        </Text>

        <Button
          title="Retry"
          icon="refresh"
          onPress={retryLoad}
        />
      </View>
    );
  }

  return <>{children}</>;
}

const createStyles = (COLORS: ThemeColors) =>
  StyleSheet.create({
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: SPACING.xl,
      gap: SPACING.lg,
    },

    title: {
      fontSize: 20,
      fontWeight: '600',
      color: COLORS.text,
      textAlign: 'center',
    },

    description: {
      fontSize: 14,
      color: COLORS.textSecondary,
      textAlign: 'center',
    },
  });