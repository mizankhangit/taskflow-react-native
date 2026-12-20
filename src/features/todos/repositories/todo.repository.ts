import type { Todo } from '../types/todo.types';

import {
  loadTodos,
  saveTodos,
} from '../services/todo.storage';

export interface TodoRepository {
  load(): Promise<Todo[]>;
  save(todos: Todo[]): Promise<void>;
}

export const todoRepository: TodoRepository = {
  load: loadTodos,
  save: saveTodos,
};