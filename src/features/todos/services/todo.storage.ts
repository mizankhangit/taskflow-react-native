
import AsyncStorage from '@react-native-async-storage/async-storage';

import type {
  Todo,
  TodoMetadata,
  TodoStorageData,
} from '../types/todo.types';

import {
  DEFAULT_TODO_METADATA,
  isTodoPriority,
  isValidDateOnly,
} from '../utils/todo.utils';

import {
  isReminderTimestamp,
} from '@/features/notifications/utils/reminder.utils';

// ============================================
// 1. Storage Configuration
// ============================================

const STORAGE_KEY = '@taskflow/todos';

const STORAGE_VERSION = 3;

// ============================================
// 2. Legacy Data Types
// ============================================

// Day 8 Todo model (without reminderAt)
type Version2Todo = Omit<Todo, 'reminderAt'>;

// Day 4–7 Todo model (without metadata)
type LegacyTodo = Omit<
  Version2Todo,
  keyof TodoMetadata
>;

// ============================================
// 3. Sequential Write Queue
// ============================================

let writeQueue: Promise<void> = Promise.resolve();

function enqueueWrite(
  operation: () => Promise<void>
): Promise<void> {
  const nextWrite = writeQueue.then(operation);

  writeQueue = nextWrite.catch(() => {
    // A failed write must not break
    // subsequent queue operations.
  });

  return nextWrite;
}

// ============================================
// 4. Version 1 Todo Validation
// ============================================

function isLegacyTodo(
  value: unknown
): value is LegacyTodo {
  if (
    typeof value !== 'object' ||
    value === null
  ) {
    return false;
  }

  const todo = value as Record<string, unknown>;

  return (
    typeof todo.id === 'string' &&
    todo.id.trim().length > 0 &&

    typeof todo.title === 'string' &&
    todo.title.trim().length > 0 &&

    typeof todo.completed === 'boolean' &&

    typeof todo.createdAt === 'string' &&

    (
      todo.updatedAt === undefined ||
      typeof todo.updatedAt === 'string'
    )
  );
}

// ============================================
// 5. Version 2 Todo Validation
// ============================================

function isVersion2Todo(
  value: unknown
): value is Version2Todo {
  // Validate original Todo fields.
  if (!isLegacyTodo(value)) {
    return false;
  }

  const metadata =
    value as LegacyTodo & Partial<TodoMetadata>;

  return (
    isTodoPriority(metadata.priority) &&

    typeof metadata.category === 'string' &&
    metadata.category.trim().length > 0 &&
    metadata.category.length <= 30 &&

    (
      metadata.dueDate === null ||
      (
        typeof metadata.dueDate === 'string' &&
        isValidDateOnly(metadata.dueDate)
      )
    )
  );
}

// ============================================
// 6. Version 3 Todo Validation
// ============================================

function isTodo(
  value: unknown
): value is Todo {
  // Validate all Version 2 fields.
  if (!isVersion2Todo(value)) {
    return false;
  }

  const reminderAt = (
    value as Version2Todo & {
      reminderAt?: unknown;
    }
  ).reminderAt;

  // Validate reminder timestamp.
  return (
    reminderAt === null ||
    isReminderTimestamp(reminderAt)
  );
}

// ============================================
// 7. Todo Array Validation
// ============================================

function isValidArray<T extends LegacyTodo>(
  value: unknown,
  validator: (item: unknown) => item is T
): value is T[] {
  if (!Array.isArray(value)) {
    return false;
  }

  if (!value.every(validator)) {
    return false;
  }

  // Prevent duplicate Todo IDs.
  const ids = new Set(
    value.map(todo => todo.id)
  );

  return ids.size === value.length;
}

// ============================================
// 8. Migration: Version 1 -> Version 3
// ============================================

function migrateLegacyTodos(
  todos: LegacyTodo[]
): Todo[] {
  return todos.map(todo => ({
    ...todo,

    // Day 8 metadata
    ...DEFAULT_TODO_METADATA,

    // Day 9 reminder
    reminderAt: null,
  }));
}

// ============================================
// 9. Migration: Version 2 -> Version 3
// ============================================

function migrateVersion2Todos(
  todos: Version2Todo[]
): Todo[] {
  return todos.map(todo => ({
    ...todo,
    reminderAt: null,
  }));
}

// ============================================
// 10. Parse, Validate & Migrate Storage Data
// ============================================

export function parseStorageData(
  raw: string
): Todo[] {
  const parsed: unknown = JSON.parse(raw);

  // ------------------------------------------
  // Legacy unversioned Todo array
  // ------------------------------------------

  if (isValidArray(parsed, isLegacyTodo)) {
    return migrateLegacyTodos(parsed);
  }

  // ------------------------------------------
  // Validate storage object
  // ------------------------------------------

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    Array.isArray(parsed)
  ) {
    throw new Error('Invalid storage data');
  }

  const data =
    parsed as Record<string, unknown>;

  // ------------------------------------------
  // Version 1 -> Version 3
  // ------------------------------------------

  if (data.version === 1) {
    if (
      !isValidArray(
        data.todos,
        isLegacyTodo
      )
    ) {
      throw new Error(
        'Invalid version 1 Todo data'
      );
    }

    return migrateLegacyTodos(data.todos);
  }

  // ------------------------------------------
  // Version 2 -> Version 3
  // ------------------------------------------

  if (data.version === 2) {
    if (
      !isValidArray(
        data.todos,
        isVersion2Todo
      )
    ) {
      throw new Error(
        'Invalid version 2 Todo data'
      );
    }

    return migrateVersion2Todos(data.todos);
  }

  // ------------------------------------------
  // Current Version 3
  // ------------------------------------------

  if (data.version === STORAGE_VERSION) {
    if (
      !isValidArray(
        data.todos,
        isTodo
      )
    ) {
      throw new Error(
        'Invalid version 3 Todo data'
      );
    }

    return data.todos;
  }

  // ------------------------------------------
  // Unsupported version
  // ------------------------------------------

  throw new Error(
    `Unsupported storage version: ${String(
      data.version
    )}`
  );
}

// ============================================
// 11. Save Todos
// ============================================

export async function saveTodos(
  todos: Todo[]
): Promise<void> {
  // Validate before writing.
  if (!isValidArray(todos, isTodo)) {
    throw new Error(
      'Cannot save invalid Todo data'
    );
  }

  const data: TodoStorageData = {
    version: STORAGE_VERSION,
    todos,
  };

  // Serialize the current snapshot.
  const serialized = JSON.stringify(data);

  // Execute writes sequentially.
  return enqueueWrite(() =>
    AsyncStorage.setItem(
      STORAGE_KEY,
      serialized
    )
  );
}

// ============================================
// 12. Load Todos
// ============================================

export async function loadTodos():
  Promise<Todo[]> {
  // Wait for previously queued writes.
  await writeQueue;

  const raw = await AsyncStorage.getItem(
    STORAGE_KEY
  );

  // First application launch.
  if (raw === null) {
    return [];
  }

  // Parse, validate and migrate.
  return parseStorageData(raw);
}

// ============================================
// 13. Clear Todo Storage
// ============================================

export async function clearTodos():
  Promise<void> {
  return enqueueWrite(() =>
    AsyncStorage.removeItem(STORAGE_KEY)
  );
}
