
import { useState, useCallback, useMemo } from 'react';

import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  Keyboard,
  Pressable,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// Shared UI components
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

// Todo components
import TodoCard from '../features/todos/components/TodoCard';
import TodoInput from '../features/todos/components/TodoInput';
import TodoProgress from '../features/todos/components/TodoProgress';
import TodoFilter from '../features/todos/components/TodoFilter';
import EditTodoModal from '../features/todos/components/EditTodoModal';
import TodoSaveStatus from '../features/todos/components/TodoSaveStatus';

import { useShallow } from
  'zustand/react/shallow';

import { useTodoStore } from
  '@/features/todos/stores/todo.store';

// Custom hooks
import { useRouter } from 'expo-router';
import { useTodoFilter } from '../features/todos/hooks/useTodoFilter';

// Types
import type {
  Todo,
  TodoFilterType,
} from '../features/todos/types/todo.types';

// Theme
import {
  SPACING,
  RADIUS,
  type ThemeColors,
} from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

import TodoMetadataFields from
  '@/features/todos/components/TodoMetadataFields';

import type {
  TodoMetadata,
} from '@/features/todos/types/todo.types';

import {
  DEFAULT_TODO_METADATA,
  normalizeTodoMetadata,
} from '@/features/todos/utils/todo.utils';

import TodoAdvancedFilters from
  '@/features/todos/components/TodoAdvancedFilters';

import type {
  TodoQueryOptions,
} from '@/features/todos/types/todo.types';

import {
  DEFAULT_TODO_QUERY,
} from '@/features/todos/utils/todo.utils';

export default function HomeScreen() {
  const { colors: COLORS } = useAppTheme();

  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );



  // ==========================================
  // 1. Todo Business Logic
  // ==========================================

  const {
    todos,
    lastDeleted,

    addTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
    undoDelete,
    dismissUndo,

    loadStatus,
    saveStatus,
    retryLoad,
    retrySave,
  } = useTodoStore(
    useShallow(state => ({
      todos: state.todos,
      lastDeleted: state.lastDeleted,

      addTodo: state.addTodo,
      updateTodo: state.updateTodo,
      toggleTodo: state.toggleTodo,
      deleteTodo: state.deleteTodo,
      undoDelete: state.undoDelete,
      dismissUndo: state.dismissUndo,

      loadStatus: state.loadStatus,
      saveStatus: state.saveStatus,
      retryLoad: state.retryLoad,
      retrySave: state.retrySave,
    }))
  );

  const router = useRouter();

  const handleViewTodo = useCallback((id: string) => {
    Keyboard.dismiss();
    router.push({
      pathname: '/tasks/[id]',
      params: {
        id,
      },
    });
  },
    [router]
  );

  // ==========================================
  // 2. UI State
  // ==========================================

  const [title, setTitle] = useState('');
  const [search, setSearch] = useState('');

  const [filter, setFilter] =
    useState<TodoFilterType>('all');

  const [editingTodo, setEditingTodo] =
    useState<Todo | null>(null);

  const { width } = useWindowDimensions();

  const [metadata, setMetadata] =
    useState<TodoMetadata>({
      ...DEFAULT_TODO_METADATA,
    });

  const [showTaskOptions, setShowTaskOptions] =
    useState(false);


  const [queryOptions, setQueryOptions] =
    useState<TodoQueryOptions>({
      ...DEFAULT_TODO_QUERY,
    });

  const [showFilters, setShowFilters] =
    useState(false);

  const categories = useMemo(() => {
    const values = new Map<string, string>();

    todos.forEach(todo => {
      const key = todo.category.toLowerCase();

      if (!values.has(key)) {
        values.set(key, todo.category);
      }
    });

    const result = [...values.values()];

    // Keep the selected option accessible
    // even if its last task is deleted.
    if (
      queryOptions.category &&
      !result.includes(queryOptions.category)
    ) {
      result.push(queryOptions.category);
    }

    return result.sort((a, b) =>
      a.localeCompare(b)
    );
  }, [todos, queryOptions.category]);

  // ==========================================
  // 3. Derived State
  // ==========================================

  const {
    filteredTodos,
    total,
    completed: completedCount,
  } = useTodoFilter(todos, filter, search, queryOptions);


  const handleClearFilters = () => {
    setSearch('');
    setFilter('all');

    setQueryOptions({
      ...DEFAULT_TODO_QUERY,
    });
  };

  // ==========================================
  // 4. Add Todo
  // ==========================================

  const handleAddTodo = () => {
    if (!title.trim()) return;

    const validMetadata =
      normalizeTodoMetadata(metadata);

    if (!validMetadata) {
      Alert.alert(
        'Invalid task information',
        'Please check the category and due date.'
      );

      setShowTaskOptions(true);

      return;
    }

    const accepted = addTodo(
      title,
      validMetadata
    );

    if (!accepted) return;

    setTitle('');
    setMetadata({
      ...DEFAULT_TODO_METADATA,
    });

    setShowTaskOptions(false);

    handleClearFilters()

    Keyboard.dismiss();
  };

  // ==========================================
  // 5. Open Edit Modal
  // ==========================================

  const handleEditTodo = useCallback(
    (todo: Todo) => {
      Keyboard.dismiss();
      setEditingTodo(todo);
    },
    []
  );

  // ==========================================
  // 6. Update Todo
  // ==========================================

  const handleUpdateTodo = (
    id: string,
    newTitle: string,
    metadata: TodoMetadata
  ) => {
    const accepted = updateTodo(
      id,
      newTitle,
      metadata
    );

    if (!accepted) return;

    setEditingTodo(null);
    Keyboard.dismiss();
  };

  // ==========================================
  // 7. Delete Todo With Confirmation
  // ==========================================

  const handleDeleteTodo = useCallback(
    (id: string) => {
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
            onPress: () => deleteTodo(id),
          },
        ],
        {
          cancelable: true,
        }
      );
    },
    [deleteTodo]
  );

  // ==========================================
  // 8. Undo Delete
  // ==========================================

  const handleUndoDelete = () => {
    undoDelete();

    handleClearFilters()
  };

  // ==========================================
  // 9. Loading State
  // ==========================================

  if (loadStatus === 'loading') {
    return (
      <SafeAreaView style={styles.centerScreen} edges={['top', 'left', 'right']}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />

        <Text style={styles.loadingTitle}>
          TaskFlow
        </Text>

        <Text style={styles.statusText}>
          Loading your tasks...
        </Text>
      </SafeAreaView>
    );
  }

  // ==========================================
  // 10. Error State
  // ==========================================

  if (loadStatus === 'error') {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <Ionicons
          name="alert-circle-outline"
          size={56}
          color={COLORS.danger}
        />

        <Text style={styles.loadingTitle}>
          Unable to load tasks
        </Text>

        <Text style={styles.statusText}>
          Your saved data has not been modified.
          Please try again.
        </Text>

        <Button
          title="Retry"
          icon="refresh"
          onPress={retryLoad}
        />
      </SafeAreaView>
    );
  }

  // ==========================================
  // 11. Main UI
  // ==========================================

  return (
    <SafeAreaView style={styles.container}>
      <View
        style={[
          styles.content,
          {
            paddingHorizontal: width < 360 ? 16 : 24,
          },
        ]}
      >
        <FlatList
          data={filteredTodos}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={styles.listContent}

          // Item Separator
          ItemSeparatorComponent={() => (
            <View style={styles.separator} />
          )}

          // ==================================
          // List Header
          // ==================================

          ListHeaderComponent={
            <View style={styles.listHeader}>

              {/* Header */}
              <View style={styles.header}>
                <View style={styles.headerText}>
                  <Text style={styles.greeting}>
                    Stay productive
                  </Text>

                  <Text style={styles.heading}>
                    My Tasks
                  </Text>
                </View>

                <View style={styles.calendarIcon}>
                  <Ionicons
                    name="calendar-outline"
                    size={24}
                    color={COLORS.primary}
                  />
                </View>
              </View>

              {/* Task Progress */}
              <TodoProgress
                total={total}
                completed={completedCount}
              />

              {/* Storage Save Status */}
              <TodoSaveStatus
                status={saveStatus}
                onRetry={retrySave}
              />

              {/* Add Todo Input */}
              <TodoInput
                value={title}
                onChange={setTitle}
                onSubmit={handleAddTodo}
              />

              <Button
                title={
                  showTaskOptions
                    ? 'Hide Task Options'
                    : 'Task Options'
                }
                variant="outline"
                icon={
                  showTaskOptions
                    ? 'chevron-up'
                    : 'options-outline'
                }
                onPress={() => {
                  setShowTaskOptions(prev => !prev);
                }}
              />

              {showTaskOptions && (
                <TodoMetadataFields
                  value={metadata}
                  onChange={setMetadata}
                />
              )}

              {/* Search Input */}
              <View style={styles.searchRow}>
                <Ionicons
                  name="search-outline"
                  size={22}
                  color={COLORS.textSecondary}
                />

                <View style={styles.searchInput}>
                  <Input
                    accessibilityLabel="Search tasks"
                    placeholder="Search tasks..."
                    value={search}
                    onChangeText={setSearch}
                    returnKeyType="search"
                    autoCorrect={false}
                    style={styles.searchTextInput}
                  />
                </View>

                {search.length > 0 && (
                  <Pressable
                    onPress={() => setSearch('')}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search"
                    hitSlop={8}
                    style={styles.clearSearchButton}
                  >
                    <Ionicons
                      name="close-circle"
                      size={22}
                      color={COLORS.textMuted}
                    />
                  </Pressable>
                )}
              </View>

              {/* Section Header */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  My tasks
                </Text>

                <Text style={styles.taskCount}>
                  {filteredTodos.length}{' '}
                  {filteredTodos.length === 1
                    ? 'task'
                    : 'tasks'}
                </Text>
              </View>

              {/* Todo Filters */}
              <TodoFilter
                value={filter}
                onChange={setFilter}
              />
              <Button
                title={
                  showFilters
                    ? 'Hide Advanced Filters'
                    : 'Advanced Filters'
                }
                icon="options-outline"
                variant="outline"
                onPress={() =>
                  setShowFilters(prev => !prev)
                }
              />

              {showFilters && (
                <>
                  <TodoAdvancedFilters
                    value={queryOptions}
                    categories={categories}
                    onChange={setQueryOptions}
                  />

                  <Button
                    title="Clear All Filters"
                    variant="outline"
                    onPress={handleClearFilters}
                  />
                </>
              )}
            </View>
          }

          // ==================================
          // Render Todo Card
          // ==================================

          renderItem={({ item }) => (
            <TodoCard
              todo={item}
              onToggle={toggleTodo}
              onDelete={handleDeleteTodo}
              onEdit={handleEditTodo}
              onView={handleViewTodo}
            />
          )}

          // ==================================
          // Empty State
          // ==================================

          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="clipboard-outline"
                size={48}
                color={COLORS.textMuted}
              />

              <Text style={styles.emptyTitle}>
                {todos.length === 0
                  ? 'No tasks yet'
                  : 'No matching tasks'}
              </Text>

              <Text style={styles.emptyText}>
                {todos.length === 0
                  ? 'Add your first task to get started.'
                  : 'Try another search or filter.'}
              </Text>

              {todos.length > 0 && (
                <Button
                  title="Clear Filters"
                  variant="outline"
                  onPress={() => {

                    handleClearFilters();
                  }}
                />
              )}
            </View>
          }
        />

        {/* ==================================
            Undo Delete Snackbar
        ================================== */}

        {lastDeleted && (
          <View style={styles.snackbar}>
            <Text
              style={styles.snackbarText}
              accessibilityLiveRegion="polite"
              numberOfLines={2}
            >
              Task deleted
            </Text>

            <Pressable
              onPress={handleUndoDelete}
              accessibilityRole="button"
              accessibilityLabel="Undo delete"
              hitSlop={8}
            >
              <Text style={styles.undoText}>
                UNDO
              </Text>
            </Pressable>

            <Pressable
              onPress={dismissUndo}
              accessibilityRole="button"
              accessibilityLabel="Dismiss message"
              hitSlop={8}
            >
              <Ionicons
                name="close"
                size={20}
                color={COLORS.onInverseSurface}
              />
            </Pressable>
          </View>
        )}
      </View>

      {/* ====================================
          Edit Todo Modal
      ==================================== */}

      {editingTodo && (
        <EditTodoModal
          key={editingTodo.id}
          todo={editingTodo}
          onClose={() => setEditingTodo(null)}
          onSave={handleUpdateTodo}
        />
      )}
    </SafeAreaView>
  );
}

// ============================================
// 12. Styles
// ============================================

const createStyles = (COLORS: ThemeColors) =>
  StyleSheet.create({
    // Main Layout
    container: {
      flex: 1,
      backgroundColor: COLORS.background,
    },

    content: {
      flex: 1,
      width: '100%',
      maxWidth: 600,
      alignSelf: 'center',
    },

    // FlatList
    listContent: {
      paddingTop: SPACING.lg,
      paddingBottom: SPACING.xxl,
    },

    listHeader: {
      gap: SPACING.xl,
      marginBottom: SPACING.lg,
    },

    separator: {
      height: SPACING.md,
    },

    // Header
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: SPACING.md,
    },

    headerText: {
      flex: 1,
      gap: SPACING.xs,
    },

    greeting: {
      fontSize: 14,
      color: COLORS.textSecondary,
    },

    heading: {
      fontSize: 32,
      fontWeight: 'bold',
      color: COLORS.text,
    },

    calendarIcon: {
      backgroundColor: COLORS.primaryLight,
      padding: SPACING.md,
      borderRadius: RADIUS.lg,
    },

    // Search
    searchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.sm,
      backgroundColor: COLORS.surface,
      paddingHorizontal: SPACING.md,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: COLORS.border,
      minHeight: 48,
    },

    searchInput: {
      flex: 1,
    },

    searchTextInput: {
      borderWidth: 0,
      paddingHorizontal: 0,
      backgroundColor: 'transparent',
    },

    clearSearchButton: {
      width: 36,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },

    // Section Header
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },

    sectionTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: COLORS.text,
    },

    taskCount: {
      fontSize: 14,
      color: COLORS.textSecondary,
    },

    // Empty State
    emptyContainer: {
      paddingVertical: 48,
      paddingHorizontal: SPACING.lg,
      alignItems: 'center',
      gap: SPACING.md,
    },

    emptyTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: COLORS.text,
    },

    emptyText: {
      fontSize: 14,
      color: COLORS.textSecondary,
      textAlign: 'center',
    },

    // Loading & Error State
    centerScreen: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: COLORS.background,
      padding: SPACING.xl,
      gap: SPACING.lg,
    },

    loadingTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: COLORS.text,
      textAlign: 'center',
    },

    statusText: {
      fontSize: 14,
      color: COLORS.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
    },

    // Undo Snackbar
    snackbar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: COLORS.inverseSurface,
      padding: SPACING.lg,
      borderRadius: RADIUS.lg,
      marginBottom: SPACING.sm,
      gap: SPACING.lg,
    },

    snackbarText: {
      flex: 1,
      color: COLORS.onInverseSurface,
      fontSize: 14,
    },

    undoText: {
      color: COLORS.inverseAccent,
      fontSize: 14,
      fontWeight: 'bold',
    },
  });
