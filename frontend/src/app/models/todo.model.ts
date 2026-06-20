/**
 * Type-safe priority levels for a Todo.
 * Must match the ENUM('Low','Medium','High') in MySQL.
 */
export type TodoPriority = 'Low' | 'Medium' | 'High';

/**
 * Shape of a Todo received from the API (matches backend TodoResponseDto).
 * Includes server-controlled fields: Id, IsCompleted, CreatedAt, UpdatedAt.
 */
export interface Todo {
  id: number;
  title: string;
  description: string | null;
  dueDate: string | null;       // ISO date string from API (e.g. "2026-06-25")
  priority: TodoPriority;
  isCompleted: boolean;
  createdAt: string;            // ISO datetime string
  updatedAt: string;            // ISO datetime string
}

/**
 * Shape of the body sent to POST /api/todos (matches backend TodoCreateDto).
 * Server controls Id, IsCompleted, CreatedAt, UpdatedAt — not the client.
 */
export interface CreateTodoRequest {
  title: string;
  description?: string | null;  // optional (the ? makes it optional)
  dueDate?: string | null;
  priority: TodoPriority;
}

/**
 * Shape of the body sent to PUT /api/todos/{id} (matches backend TodoUpdateDto).
 * Includes IsCompleted so the client can mark a todo as done/undone.
 */
export interface UpdateTodoRequest {
  title: string;
  description?: string | null;
  dueDate?: string | null;
  priority: TodoPriority;
  isCompleted: boolean;
}
