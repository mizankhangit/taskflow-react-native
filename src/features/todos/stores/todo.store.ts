import {
  isReminderTimestamp,
} from '@/features/notifications/utils/reminder.utils';
import { create } from 'zustand';
import * as Crypto from 'expo-crypto';
import type {
  TodoMetadata,
} from '../types/todo.types';

import {
  DEFAULT_TODO_METADATA,
  normalizeTodoMetadata,
} from '../utils/todo.utils';

import type {
  Todo,
  TodoState,
  TodoAction,
  LoadStatus,
  SaveStatus,
} from '../types/todo.types';

import {
  todoReducer,
  initialTodoState,
} from '../reducers/todo.reducer';

import {
  todoRepository,
  type TodoRepository,
} from '../repositories/todo.repository';

import {
  normalizeTodoTitle,
} from '../utils/todo.utils';

interface TodoStore extends TodoState {
  loadStatus: LoadStatus;
  saveStatus: SaveStatus;

  initialize: () => Promise<void>;

  addTodo: (
    title: string,
    metadata?: TodoMetadata
  ) => boolean;

  updateTodo: (
    id: string,
    title: string,
    metadata?: TodoMetadata
  ) => boolean;

  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;

  undoDelete: () => void;
  dismissUndo: () => void;

  retryLoad: () => void;
  retrySave: () => void;

  setReminder: (
    id: string,
    reminderAt: string | null
  ) => boolean;
}

export function createTodoStore(repository: TodoRepository = todoRepository) {

  return create<TodoStore>()((set, get) => {
    // Track the currently running hydration.
    let hydrationPromise: Promise<void> | null = null;

    // Identify the latest persistence request.
    let latestWriteId = 0;

    // ========================================
    // PERSISTENCE
    // ========================================

    const persistSnapshot = (nextState: TodoState) => {
      const snapshot = nextState.todos;
      const writeId = ++latestWriteId;

      // The repository delegates writes to
      // the existing Day 4 sequential queue.
      const operation = Promise.resolve().then(
        () => repository.save(snapshot)
      );

      // Update UI immediately.
      set({
        ...nextState,
        saveStatus: 'saving',
      });

      void operation.then(
        () => {
          // Ignore outdated write results.
          if (
            writeId !== latestWriteId ||
            get().todos !== snapshot
          ) {
            return;
          }

          set({
            saveStatus: 'saved',
          });
        },

        error => {
          if (
            writeId !== latestWriteId ||
            get().todos !== snapshot
          ) {
            return;
          }

          console.error(
            'Failed to save todos:',
            error
          );

          set({
            saveStatus: 'error',
          });
        }
      );
    };

    // ========================================
    // REDUCER INTEGRATION
    // ========================================

    const applyAction = (
      action: TodoAction
    ): boolean => {
      const current = get();

      // Prevent mutations before hydration.
      if (current.loadStatus !== 'ready') {
        return false;
      }

      const previousState: TodoState = {
        todos: current.todos,
        lastDeleted: current.lastDeleted,
      };

      const nextState = todoReducer(
        previousState,
        action
      );

      // No state changes.
      if (nextState === previousState) {
        return false;
      }

      if (nextState.todos !== previousState.todos) {
        persistSnapshot(nextState);
      } else {
        set(nextState);
      }

      return true;
    };

    // ========================================
    // INITIAL HYDRATION
    // ========================================

    const initialize = (): Promise<void> => {
      if (get().loadStatus === 'ready') {
        return Promise.resolve();
      }

      // Prevent duplicate initialization.
      if (hydrationPromise) {
        return hydrationPromise;
      }

      const operation = Promise.resolve()
        .then(async () => {
          try {
            const savedTodos =
              await repository.load();

            set({
              todos: savedTodos,
              lastDeleted: null,
              loadStatus: 'ready',
              saveStatus: 'saved',
            });
          } catch (error) {
            console.error(
              'Failed to load todos:',
              error
            );

            set({
              loadStatus: 'error',
              saveStatus: 'idle',
            });
          }
        })
        .finally(() => {
          hydrationPromise = null;
        });

      hydrationPromise = operation;

      set({
        loadStatus: 'loading',
      });

      return operation;
    };

    // ========================================
    // STORE STATE & ACTIONS
    // ========================================

    return {
      ...initialTodoState,

      loadStatus: 'loading',
      saveStatus: 'idle',

      initialize,

      // CREATE TODO
      addTodo: (
        title,
        metadata = DEFAULT_TODO_METADATA
      ) => {
        if (get().loadStatus !== 'ready') {
          return false;
        }

        const value = normalizeTodoTitle(title);

        const validMetadata =
          normalizeTodoMetadata(metadata);

        if (
          value === null ||
          validMetadata === null
        ) {
          return false;
        }

        const now = new Date().toISOString();

        const todo: Todo = {
          id: Crypto.randomUUID(),
          title: value,
          completed: false,
          createdAt: now,
          updatedAt: now,

          ...validMetadata,
  reminderAt: null,
        };

        return applyAction({
          type: 'ADD_TODO',
          payload: todo,
        });
      },

      // UPDATE TODO
      updateTodo: (id, title, metadata) => {
        if (get().loadStatus !== 'ready') {
          return false;
        }

        const task = get().todos.find(
          todo => todo.id === id
        );

        if (!task) {
          return false;
        }

        const value = normalizeTodoTitle(title);

        const validMetadata =
          normalizeTodoMetadata(
            metadata ?? {
              priority: task.priority,
              category: task.category,
              dueDate: task.dueDate,
            }
          );

        if (
          value === null ||
          validMetadata === null
        ) {
          return false;
        }

        applyAction({
          type: 'UPDATE_TODO',
          payload: {
            id,
            title: value,
            metadata: validMetadata,
            updatedAt: new Date().toISOString(),
          },
        });

        return true;
      },

      // TOGGLE TODO
      toggleTodo: (id) => {
        applyAction({
          type: 'TOGGLE_TODO',
          payload: {
            id,
            updatedAt: new Date().toISOString(),
          },
        });
      },

      // DELETE TODO
      deleteTodo: (id) => {
        applyAction({
          type: 'DELETE_TODO',
          payload: id,
        });
      },

      // UNDO DELETE
      undoDelete: () => {
        applyAction({
          type: 'UNDO_DELETE',
        });
      },

      // DISMISS UNDO
      dismissUndo: () => {
        applyAction({
          type: 'DISMISS_UNDO',
        });
      },

      // RETRY HYDRATION
      retryLoad: () => {
        if (get().loadStatus !== 'error') {
          return;
        }

        void initialize();
      },

      // RETRY PERSISTENCE
      retrySave: () => {
        const state = get();

        if (
          state.loadStatus !== 'ready' ||
          state.saveStatus !== 'error'
        ) {
          return;
        }

        persistSnapshot({
          todos: state.todos,
          lastDeleted: state.lastDeleted,
        });
      },
      setReminder: (id, reminderAt) => {
  const state = get();

  if (state.loadStatus !== 'ready') {
    return false;
  }

  const task = state.todos.find(
    todo => todo.id === id
  );

  if (!task) return false;

  if (reminderAt !== null) {
    if (task.completed) {
      return false;
    }

    if (
      !isReminderTimestamp(reminderAt) ||
      Date.parse(reminderAt) <= Date.now()
    ) {
      return false;
    }
  }

  if (task.reminderAt === reminderAt) {
    return true;
  }

  return applyAction({
    type: 'SET_REMINDER',
    payload: {
      id,
      reminderAt,
      updatedAt: new Date().toISOString(),
    },
  });
},
    };
  });
}

// Single shared store for the application.
export const useTodoStore = createTodoStore();
