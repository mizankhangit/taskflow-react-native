export type TodoPriority =
  | 'low'
  | 'medium'
  | 'high';

export interface TodoMetadata {
  priority: TodoPriority;
  category: string;
  dueDate: string | null;
}

export interface Todo extends TodoMetadata {
  id: string;
  title: string;
  completed: boolean;

  createdAt: string;
  updatedAt?: string;

  reminderAt?: string;
}

export type TodoSort =
  | 'newest'
  | 'oldest'
  | 'priority'
  | 'dueDate';

export type PriorityFilter =
  | 'all'
  | TodoPriority;

export interface TodoQueryOptions {
  priority: PriorityFilter;
  category: string;
  sortBy: TodoSort;
}

export type TodoFilterType =
  | 'all'
  | 'pending'
  | 'completed';

export interface DeletedTodo {
  todo: Todo;
  index: number;
}

export interface TodoState {
  todos: Todo[];
  lastDeleted: DeletedTodo | null;
}

export interface TodoStorageData {
  version: 3;
  todos: Todo[];
}

export type LoadStatus =
  | 'loading'
  | 'ready'
  | 'error';

export type SaveStatus =
  | 'idle'
  | 'saving'
  | 'saved'
  | 'error';


export type TodoAction = | {
    type: 'HYDRATE';
    payload: Todo[];
  }
  | {
    type: 'ADD_TODO';
    payload: Todo;
  }
  | {
    type: 'UPDATE_TODO';
    payload: {
      id: string;
      title: string;
      updatedAt: string;
      metadata?: TodoMetadata;
    };
  }
  | {
    type: 'TOGGLE_TODO';
    payload: {
      id: string;
      updatedAt: string;
    };
  }
  | {
    type: 'DELETE_TODO';
    payload: string;
  }
  | {
    type: 'UNDO_DELETE';
  }
  | {
    type: 'DISMISS_UNDO';
  }
  | {
    type: 'SET_REMINDER';
    payload: {
      id: string;
      reminderAt: string | null;
      updatedAt: string;
    };
  }