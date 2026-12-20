
import { useMemo, useState } from 'react';

import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import type {
  TodoMetadata,
} from '../types/todo.types';

import TodoMetadataFields from './TodoMetadataFields';

import {
  normalizeTodoMetadata,
} from '../utils/todo.utils';

import { Ionicons } from '@expo/vector-icons';

import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

import {
  RADIUS,
  SPACING,
  type ThemeColors,
} from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

import type { Todo } from '../types/todo.types';

interface EditTodoModalProps {
  todo: Todo;

  onClose: () => void;

  onSave: (
    id: string,
    title: string,
    metadata: TodoMetadata
  ) => void;
}

export default function EditTodoModal({
  todo,
  onClose,
  onSave,
}: EditTodoModalProps) {
  const { colors: COLORS } = useAppTheme();

  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );

  const [title, setTitle] = useState(todo.title);
  const [metadata, setMetadata] =
    useState<TodoMetadata>({
      priority: todo.priority,
      category: todo.category,
      dueDate: todo.dueDate,
    });

  const [error, setError] = useState('');

  const handleSave = () => {
    const value = title.trim();

    if (!value) {
      setError('Task name is required');
      return;
    }

    if (value.length > 100) {
      setError('Maximum 100 characters allowed');
      return;
    }

    const validMetadata =
      normalizeTodoMetadata(metadata);

    if (!validMetadata) {
      setError('Please check the task information');
      return;
    }

    onSave(todo.id, value, validMetadata);
  };

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : 'height'
        }
      >
        <View
          style={styles.modal}
          accessibilityViewIsModal
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              gap: SPACING.lg,
            }}
          >

            <View style={styles.header}>
              <Text style={styles.heading}>
                Edit Task
              </Text>

              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Close edit task"
                hitSlop={12}
              >
                <Ionicons
                  name="close"
                  size={24}
                  color={COLORS.textSecondary}
                />
              </Pressable>
            </View>

            <Input
              label="Task name"
              value={title}
              error={error}
              onChangeText={value => {
                setTitle(value);
                setError('');
              }}
              maxLength={100}
              onSubmitEditing={handleSave}
              returnKeyType="done"
            />

            <TodoMetadataFields
              value={metadata}
              onChange={value => {
                setMetadata(value);
                setError('');
              }}
            />

            <Text style={styles.counter}>
              {title.length}/100
            </Text>

            <View style={styles.actions}>
              <View style={styles.action}>
                <Button
                  title="Cancel"
                  variant="outline"
                  onPress={onClose}
                />
              </View>

              <View style={styles.action}>
                <Button
                  title="Save"
                  onPress={handleSave}
                  disabled={
                    !title.trim() ||
                    normalizeTodoMetadata(metadata) === null
                  }
                />
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const createStyles = (COLORS: ThemeColors) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: COLORS.overlay,
      justifyContent: 'center',
      alignItems: 'center',
      padding: SPACING.xl,
    },

    modal: {
      width: '100%',
      maxWidth: 420,
      maxHeight: '85%',
      backgroundColor: COLORS.surface,
      padding: SPACING.xl,
      borderRadius: RADIUS.xl,
      gap: SPACING.lg,
    },

    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },

    heading: {
      fontSize: 24,
      fontWeight: 'bold',
      color: COLORS.text,
    },

    counter: {
      textAlign: 'right',
      fontSize: 12,
      color: COLORS.textSecondary,
    },

    actions: {
      flexDirection: 'row',
      gap: SPACING.md,
    },

    action: {
      flex: 1,
    },
  });
