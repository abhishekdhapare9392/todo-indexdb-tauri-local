import Dexie, { Table } from 'dexie';

export interface Todo {
  id?: number;
  title: string;
  date: string;
  done: boolean;
  priority: number;
}

class TodoDatabase extends Dexie {
  todos!: Table<Todo>;

  constructor() {
    super('todo_db');
    this.version(1).stores({
      todos: '++id, title, date, done, priority'
    });
  }
}

export const db = new TodoDatabase();

// Helper functions
export const addTodo = async (todo: Omit<Todo, 'id'>): Promise<number> => {
  return await db.todos.add(todo as Todo);
}

export const getTodosByDate = async (dateStr: string): Promise<Todo[]> => {
  return await db.todos.where('date').equals(dateStr).sortBy('id');
}

export const updateTodo = async (id: number, patch: Partial<Todo>): Promise<number> => {
  return await db.todos.update(id, patch);
}

export const deleteTodo = async (id: number): Promise<void> => {
  return await db.todos.delete(id);
}

export const clearAll = async (): Promise<void> => {
  return await db.todos.clear();
}

