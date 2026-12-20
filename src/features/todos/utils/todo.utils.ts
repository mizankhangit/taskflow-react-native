import type {
  TodoMetadata,
  TodoPriority,
  TodoQueryOptions,
  Todo,
  TodoFilterType,
} from '../types/todo.types';

export const MAX_TODO_LENGTH = 100;

export function normalizeTodoTitle(
  title: string
): string | null {
  const value = title.trim();

  if (
    !value ||
    value.length > MAX_TODO_LENGTH
  ) {
    return null;
  }

  return value;
}

export function getTodoStats(todos: Todo[]) {
  const total = todos.length;

  const completed = todos.filter(
    todo => todo.completed
  ).length;

  const pending = total - completed;

  const progress = total
    ? Math.round((completed / total) * 100)
    : 0;

  return {
    total,
    completed,
    pending,
    progress,
  };
}

export const DEFAULT_TODO_QUERY:
  TodoQueryOptions = {
    priority: 'all',
    category: '',
    sortBy: 'newest',
  };

export const PRIORITY_ORDER = {
  high: 3,
  medium: 2,
  low: 1,
};

function createdTime(todo: Todo): number {
  const time = Date.parse(todo.createdAt);

  return Number.isNaN(time) ? 0 : time;
}

export function filterTodos(
  todos: Todo[],
  filter: TodoFilterType,
  search: string,
  options: TodoQueryOptions =
    DEFAULT_TODO_QUERY
): Todo[] {
  const query = search
    .trim()
    .toLowerCase();

  const selectedCategory =
    options.category.trim().toLowerCase();

  const result = todos.filter(todo => {
    const matchesSearch =
      todo.title.toLowerCase().includes(query) ||
      todo.category.toLowerCase().includes(query);

    const matchesStatus =
      filter === 'all' ||
      (
        filter === 'pending' &&
        !todo.completed
      ) ||
      (
        filter === 'completed' &&
        todo.completed
      );

    const matchesPriority =
      options.priority === 'all' ||
      todo.priority === options.priority;

    const matchesCategory =
      !selectedCategory ||
      todo.category.toLowerCase() ===
        selectedCategory;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority &&
      matchesCategory
    );
  });

  return result.sort((a, b) => {
    const newestFirst =
      createdTime(b) - createdTime(a);

    switch (options.sortBy) {
      case 'oldest':
        return createdTime(a) - createdTime(b);

      case 'priority':
        return (
          PRIORITY_ORDER[b.priority] -
          PRIORITY_ORDER[a.priority] ||
          newestFirst
        );

      case 'dueDate':
        // Tasks without deadlines go last.
        if (!a.dueDate && !b.dueDate) {
          return newestFirst;
        }

        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;

        return (
          a.dueDate.localeCompare(b.dueDate) ||
          newestFirst
        );

      case 'newest':
      default:
        return newestFirst;
    }
  });
}


export const DEFAULT_TODO_METADATA:TodoMetadata = {
  priority: 'medium',
  category: 'General',
  dueDate: null,
};

export function isTodoPriority( value: unknown ): value is TodoPriority {
  return (
    value === 'low' ||
    value === 'medium' ||
    value === 'high'
  );
}

export function isValidDateOnly(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(
    `${value}T00:00:00.000Z`
  );
  if (Number.isNaN(date.getTime())) {
    return false;
  }
  return date.toISOString().slice(0, 10) === value;
}

export function normalizeTodoMetadata(input: TodoMetadata): TodoMetadata | null {
  if (!isTodoPriority(input.priority)) {
    return null;
  }

  const category =
    input.category.trim() || 'General';

  if (category.length > 30) {
    return null;
  }

  const dueDate =
    input.dueDate?.trim() || null;

  if (dueDate && !isValidDateOnly(dueDate)) {
    return null;
  }

  return {
    priority: input.priority,
    category,
    dueDate,
  };
}

export function getLocalDateString(date = new Date()): string {
  const year = String(date.getFullYear())
    .padStart(4, '0');

  const month = String(date.getMonth() + 1)
    .padStart(2, '0');

  const day = String(date.getDate())
    .padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function isOverdue(todo: Todo, today = getLocalDateString()): boolean {
  return (
    !todo.completed &&
    todo.dueDate !== null &&
    todo.dueDate < today
  );
}