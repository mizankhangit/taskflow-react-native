
import {
  useReducer,
  useCallback,
} from 'react';

import * as Crypto from 'expo-crypto';

import type { Todo } from '../types/todo.types';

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

import {
  useTodoPersistence,
} from './useTodoPersistence';

export function useTodos(
  repository: TodoRepository = todoRepository
) {
  const [state, dispatch] = useReducer(
    todoReducer,
    initialTodoState
  );

  const hydrate = useCallback(
    (todos: Todo[]) => {
      dispatch({
        type: 'HYDRATE',
        payload: todos,
      });
    },
    []
  );

  const persistence = useTodoPersistence({
    todos: state.todos,
    repository,
    onHydrate: hydrate,
  });

  const { loadStatus } = persistence;

  // CREATE
  const addTodo = useCallback(
    (title: string): boolean => {
      if (loadStatus !== 'ready') {
        return false;
      }

      const value = normalizeTodoTitle(title);

      if (value === null) return false;

      const now = new Date().toISOString();

      const todo: Todo = {
        id: Crypto.randomUUID(),
        title: value,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };

      dispatch({
        type: 'ADD_TODO',
        payload: todo,
      });

      return true;
    },
    [loadStatus]
  );

  // UPDATE
  const updateTodo = useCallback(
    (id: string, title: string): boolean => {
      if (loadStatus !== 'ready') {
        return false;
      }

      const value = normalizeTodoTitle(title);

      if (value === null) return false;

      dispatch({
        type: 'UPDATE_TODO',
        payload: {
          id,
          title: value,
          updatedAt: new Date().toISOString(),
        },
      });

      return true;
    },
    [loadStatus]
  );

  // TOGGLE
  const toggleTodo = useCallback(
    (id: string) => {
      if (loadStatus !== 'ready') return;

      dispatch({
        type: 'TOGGLE_TODO',
        payload: {
          id,
          updatedAt: new Date().toISOString(),
        },
      });
    },
    [loadStatus]
  );

  // DELETE
  const deleteTodo = useCallback(
    (id: string) => {
      if (loadStatus !== 'ready') return;

      dispatch({
        type: 'DELETE_TODO',
        payload: id,
      });
    },
    [loadStatus]
  );

  // UNDO DELETE
  const undoDelete = useCallback(() => {
    if (loadStatus !== 'ready') return;

    dispatch({
      type: 'UNDO_DELETE',
    });
  }, [loadStatus]);

  // DISMISS UNDO
  const dismissUndo = useCallback(() => {
    dispatch({
      type: 'DISMISS_UNDO',
    });
  }, []);

  return {
    todos: state.todos,
    lastDeleted: state.lastDeleted,

    addTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
    undoDelete,
    dismissUndo,

    ...persistence,
  };
}
