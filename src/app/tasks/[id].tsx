
import { useMemo, useState } from 'react';
import TodoReminder from
  '@/features/notifications/components/TodoReminder';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';

import {
  useRouter,
  useLocalSearchParams,
} from 'expo-router';

import { SafeAreaView } from
  'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import Button from '@/components/ui/Button';

import { useShallow } from
  'zustand/react/shallow';

import { useTodoStore } from
  '@/features/todos/stores/todo.store';

import EditTodoModal from
  '@/features/todos/components/EditTodoModal';

import TodoReady from
  '@/features/todos/components/TodoReady';

import TodoSaveStatus from
  '@/features/todos/components/TodoSaveStatus';

import {
  SPACING,
  RADIUS,
  type ThemeColors,
} from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { TodoMetadata } from '@/features/todos/types/todo.types';

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Unknown';
  }

  return date.toLocaleString();
}

export default function TaskDetailsScreen() {
  const { colors: COLORS } = useAppTheme();

  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );

  const router = useRouter();

  const { id } = useLocalSearchParams<{
    id: string;
  }>();

  const task = useTodoStore(
    state => state.todos.find(
      todo => todo.id === id
    )
  );

  const {
    toggleTodo,
    updateTodo,
    deleteTodo,
    saveStatus,
    retrySave,
  } = useTodoStore(
    useShallow(state => ({
      toggleTodo: state.toggleTodo,
      updateTodo: state.updateTodo,
      deleteTodo: state.deleteTodo,
      saveStatus: state.saveStatus,
      retrySave: state.retrySave,
    }))
  );

  const [isEditing, setIsEditing] =
    useState(false);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleDelete = () => {
    if (!task) return;

    Alert.alert(
      'Delete task?',
      'Are you sure you want to delete this task?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteTodo(task.id);
            goBack();
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleUpdate = (
    taskId: string,
    title: string,
    metadata: TodoMetadata
  ) => {
    if (updateTodo(taskId, title, metadata)) {
      setIsEditing(false);
    }
  };
  return (
    <SafeAreaView
      style={styles.container}
      edges={['bottom', 'left', 'right']}
    >
      <TodoReady>
        {!task ? (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="alert-circle-outline"
              size={56}
              color={COLORS.textMuted}
            />

            <Text style={styles.heading}>
              Task not found
            </Text>

            <Text style={styles.description}>
              This task may have been deleted
              or does not exist.
            </Text>

            <Button
              title="Go Back"
              icon="arrow-back"
              onPress={goBack}
            />
          </View>
        ) : (
          <>
            <ScrollView
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.card}>
                <View style={styles.iconWrapper}>
                  <Ionicons
                    name={
                      task.completed
                        ? 'checkmark-circle'
                        : 'clipboard-outline'
                    }
                    size={40}
                    color={
                      task.completed
                        ? COLORS.success
                        : COLORS.primary
                    }
                  />
                </View>

                <Text style={styles.heading}>
                  {task.title}
                </Text>

                <Text
                  style={[
                    styles.status,
                    {
                      color: task.completed
                        ? COLORS.success
                        : COLORS.warning,
                    },
                  ]}
                >
                  {task.completed
                    ? 'Completed'
                    : 'Pending'}
                </Text>

                <View style={styles.divider} />

                <Text style={styles.label}>
                  Task ID
                </Text>

                <Text
                  selectable
                  style={styles.description}
                >
                  {task.id}
                </Text>

                <Text style={styles.label}>
                  Created at
                </Text>

                <Text style={styles.description}>
                  {formatDate(task.createdAt)}
                </Text>

                <Text style={styles.label}>
                  Last updated
                </Text>

                <Text style={styles.description}>
                  {formatDate(
                    task.updatedAt ?? task.createdAt
                  )}
                </Text>

                <Text style={styles.label}>Priority</Text>
                <Text style={styles.description}>
                  {task.priority.toUpperCase()}
                </Text>

                <Text style={styles.label}>Category</Text>
                <Text style={styles.description}>
                  {task.category}
                </Text>

                <Text style={styles.label}>Due Date</Text>
                <Text style={styles.description}>
                  {task.dueDate ?? 'No due date'}
                </Text>
              </View>

              <TodoReminder
  key={`${task.id}:${task.reminderAt ?? 'none'}`}
  todo={task}
/>

              <TodoSaveStatus
                status={saveStatus}
                onRetry={retrySave}
              />

              <Button
                title={
                  task.completed
                    ? 'Mark as Pending'
                    : 'Mark as Completed'
                }
                icon={
                  task.completed
                    ? 'refresh'
                    : 'checkmark'
                }
                onPress={() => toggleTodo(task.id)}
              />

              <Button
                title="Edit Task"
                icon="pencil-outline"
                variant="outline"
                onPress={() => setIsEditing(true)}
              />

              <Button
                title="Delete Task"
                icon="trash-outline"
                variant="danger"
                onPress={handleDelete}
              />
            </ScrollView>

            {isEditing && (
              <EditTodoModal
                key={task.id}
                todo={task}
                onClose={() => setIsEditing(false)}
                onSave={handleUpdate}
              />
            )}
          </>
        )}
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

    card: {
      backgroundColor: COLORS.surface,
      padding: SPACING.xl,
      borderRadius: RADIUS.xl,
      gap: SPACING.md,
    },

    iconWrapper: {
      alignSelf: 'flex-start',
      backgroundColor: COLORS.primaryLight,
      padding: SPACING.lg,
      borderRadius: RADIUS.xl,
    },

    heading: {
      fontSize: 26,
      fontWeight: 'bold',
      color: COLORS.text,
    },

    status: {
      fontSize: 14,
      fontWeight: '600',
    },

    divider: {
      height: 1,
      backgroundColor: COLORS.border,
      marginVertical: SPACING.sm,
    },

    label: {
      fontSize: 14,
      fontWeight: '600',
      color: COLORS.text,
    },

    description: {
      fontSize: 14,
      color: COLORS.textSecondary,
      lineHeight: 22,
    },

    emptyContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: SPACING.xl,
      gap: SPACING.lg,
    },
  });
