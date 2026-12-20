import { useMemo } from 'react';

import type {
  Todo,
  TodoFilterType,
  TodoQueryOptions,
} from '../types/todo.types';

import {
  filterTodos,
  getTodoStats,
  DEFAULT_TODO_QUERY,
} from '../utils/todo.utils';

export function useTodoFilter(
  todos: Todo[],
  filter: TodoFilterType,
  search: string,
  options: TodoQueryOptions =
    DEFAULT_TODO_QUERY
) {
  const {
    priority,
    category,
    sortBy,
  } = options;

  const filteredTodos = useMemo(
    () =>
      filterTodos(
        todos,
        filter,
        search,
        {
          priority,
          category,
          sortBy,
        }
      ),
    [
      todos,
      filter,
      search,
      priority,
      category,
      sortBy,
    ]
  );

  const stats = useMemo(
    () => getTodoStats(todos),
    [todos]
  );

  return {
    filteredTodos,
    ...stats,
  };
}