import { useMemo } from 'react';
import {
  isOverdue,
} from '../utils/todo.utils';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { Todo } from '../types/todo.types';
import {
  SPACING,
  RADIUS,
  type ThemeColors,
} from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';



interface TodoCardProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onView: (id: string) => void;
}

export default function TodoCard({
  todo,
  onToggle,
  onDelete,
  onEdit,
  onView,
}: TodoCardProps) {
  const { colors: COLORS } = useAppTheme();

  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );

  const priorityColor =
    todo.priority === 'high'
      ? COLORS.danger
      : todo.priority === 'medium'
        ? COLORS.warning
        : COLORS.success;

  const overdue = isOverdue(todo);

  return (
    <View style={styles.card}>
      <Pressable
        style={styles.content}
        onPress={() => onToggle(todo.id)}
        accessibilityRole="checkbox"
        accessibilityState={{
          checked: todo.completed,
        }}
      >
        <Ionicons
          name={
            todo.completed
              ? 'checkmark-circle'
              : 'ellipse-outline'
          }
          size={26}
          color={
            todo.completed
              ? COLORS.primary
              : COLORS.textMuted
          }
        />

        <View style={styles.textContainer}>
          <Text
            style={[
              styles.title,
              todo.completed && styles.completed,
            ]}
          >
            {todo.title}
          </Text>

          <Text style={styles.status}>
            {todo.completed ? 'Completed' : 'Pending'}
          </Text>

          <View style={styles.metadataRow}>
            <Text
              style={[
                styles.priorityText,
                { color: priorityColor },
              ]}
            >
              {todo.priority.toUpperCase()}
            </Text>

            <Text style={styles.metadataText}>
              {todo.category}
            </Text>
          </View>

          {todo.dueDate && (
            <View style={styles.metadataRow}>
              <Ionicons
                name="calendar-outline"
                size={14}
                color={
                  overdue
                    ? COLORS.danger
                    : COLORS.textSecondary
                }
              />

              <Text
                style={[
                  styles.metadataText,
                  overdue && {
                    color: COLORS.danger,
                  },
                ]}
              >
                {todo.dueDate}
                {overdue ? ' · Overdue' : ''}
              </Text>
            </View>
          )}

          {todo.reminderAt &&
  !todo.completed &&
  Date.parse(todo.reminderAt) > Date.now() && (
    <View style={styles.metadataRow}>
      <Ionicons
        name="notifications-outline"
        size={14}
        color={COLORS.primary}
      />

      <Text style={styles.metadataText}>
        Reminder set
      </Text>
    </View>
  )}
        </View>
      </Pressable>
      <Pressable
        style={styles.deleteButton}
        onPress={() => onEdit(todo)}
        accessibilityRole="button"
        accessibilityLabel={`Edit ${todo.title}`}
      >
        <Ionicons
          name="pencil-outline"
          size={20}
          color={COLORS.primary}
        />
      </Pressable>

      <Pressable
        style={styles.deleteButton}
        onPress={() => onDelete(todo.id)}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${todo.title}`}
        hitSlop={6}
      >
        <Ionicons
          name="trash-outline"
          size={20}
          color={COLORS.danger}
        />
      </Pressable>

      <Pressable
        style={styles.deleteButton}
        onPress={() => onView(todo.id)}
        accessibilityRole="button"
        accessibilityLabel={`View details of ${todo.title}`}
      >
        <Ionicons
          name="chevron-forward"
          size={20}
          color={COLORS.textSecondary}
        />
      </Pressable>
    </View>
  );
}

const createStyles = (COLORS: ThemeColors) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: COLORS.surface,
      padding: SPACING.lg,
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      borderColor: COLORS.border,
      gap: SPACING.sm,
    },

    content: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.md,
    },

    textContainer: {
      flex: 1,
      gap: SPACING.xs,
    },

    title: {
      fontSize: 16,
      fontWeight: '500',
      color: COLORS.text,
    },

    completed: {
      textDecorationLine: 'line-through',
      color: COLORS.textMuted,
    },

    status: {
      fontSize: 12,
      color: COLORS.textSecondary,
    },

    deleteButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },

    metadataRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: SPACING.xs,
    },

    priorityText: {
      fontSize: 11,
      fontWeight: '700',
    },

    metadataText: {
      fontSize: 12,
      color: COLORS.textSecondary,
    },
  });