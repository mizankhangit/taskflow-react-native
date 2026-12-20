
import type {
  TodoState,
  TodoAction,
} from '../types/todo.types';

export const initialTodoState: TodoState = {
  todos: [],
  lastDeleted: null,
};

export function todoReducer(
  state: TodoState,
  action: TodoAction
): TodoState {
  switch (action.type) {
    case 'HYDRATE':
      return {
        todos: action.payload,
        lastDeleted: null,
      };

    case 'ADD_TODO': {
      const exists = state.todos.some(
        todo => todo.id === action.payload.id
      );

      if (exists) return state;

      return {
        ...state,
        todos: [
          action.payload,
          ...state.todos,
        ],
      };
    }

   case 'UPDATE_TODO': {
  const {
    id,
    title,
    updatedAt,
    metadata,
  } = action.payload;

  const target = state.todos.find(
    todo => todo.id === id
  );

  if (!target) return state;

  const nextMetadata = metadata ?? {
    priority: target.priority,
    category: target.category,
    dueDate: target.dueDate,
  };

  const unchanged =
    target.title === title &&
    target.priority === nextMetadata.priority &&
    target.category === nextMetadata.category &&
    target.dueDate === nextMetadata.dueDate;

  if (unchanged) {
    return state;
  }

  return {
    ...state,

    todos: state.todos.map(todo =>
      todo.id === id
        ? {
            ...todo,
            ...nextMetadata,
            title,
            updatedAt,
          }
        : todo
    ),
  };
}

    case 'TOGGLE_TODO': {
      const { id, updatedAt } =
        action.payload;

      if (!state.todos.some(todo => todo.id === id)) {
        return state;
      }

      return {
        ...state,
        todos: state.todos.map(todo =>
          todo.id === id
            ? {
                ...todo,
                completed: !todo.completed,
                updatedAt,
              }
            : todo
        ),
      };
    }

    case 'DELETE_TODO': {
      const index = state.todos.findIndex(
        todo => todo.id === action.payload
      );

      if (index === -1) return state;

      return {
        ...state,
        todos: state.todos.filter(
          todo => todo.id !== action.payload
        ),
        lastDeleted: {
          todo: state.todos[index],
          index,
        },
      };
    }

    case 'UNDO_DELETE': {
      if (!state.lastDeleted) {
        return state;
      }

      const { todo, index } =
        state.lastDeleted;

      if (state.todos.some(t => t.id === todo.id)) {
        return {
          ...state,
          lastDeleted: null,
        };
      }

      const restoredTodos = [...state.todos];

      restoredTodos.splice(
        Math.min(index, restoredTodos.length),
        0,
        todo
      );

      return {
        ...state,
        todos: restoredTodos,
        lastDeleted: null,
      };
    }

    case 'DISMISS_UNDO':
      if (!state.lastDeleted) return state;

      return {
        ...state,
        lastDeleted: null,
      };

    case 'SET_REMINDER': {
  const {
    id,
    reminderAt,
    updatedAt,
  } = action.payload;

  const task = state.todos.find(
    todo => todo.id === id
  );

  if (
    !task ||
    task.reminderAt === reminderAt
  ) {
    return state;
  }

  return {
    ...state,

    todos: state.todos.map(todo =>
      todo.id === id
        ? {
            ...todo,
            reminderAt,
            updatedAt,
          }
        : todo
    ),
  };
}

    default: {
      const exhaustiveCheck: never = action;
      return state;
    }
  }
}
