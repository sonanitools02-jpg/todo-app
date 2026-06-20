import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Todo, CreateTodoRequest, UpdateTodoRequest } from '../models/todo.model';

/**
 * Type for status filter query parameter.
 * Matches the backend's expected values: 'all' | 'pending' | 'completed'.
 */
export type TodoStatusFilter = 'all' | 'pending' | 'completed';

/**
 * TodoService — centralizes all backend communication for Todos.
 * Inject this into any component that needs todo data.
 */
@Injectable({ providedIn: 'root' })
export class TodoService {
  // Base URL of the ASP.NET Core API
  private readonly apiUrl = 'http://localhost:5148/api/todos';

  // Inject HttpClient (modern Angular 22 syntax using inject())
  private readonly http = inject(HttpClient);

  /**
   * GET /api/todos?status=all|pending|completed
   */
  getAllTodos(status: TodoStatusFilter = 'all'): Observable<Todo[]> {
    const params = new HttpParams().set('status', status);
    return this.http
      .get<Todo[]>(this.apiUrl, { params })
      .pipe(catchError(this.handleError));
  }

  /**
   * GET /api/todos/{id}
   */
  getTodoById(id: number): Observable<Todo> {
    return this.http
      .get<Todo>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  /**
   * POST /api/todos
   */
  createTodo(payload: CreateTodoRequest): Observable<Todo> {
    return this.http
      .post<Todo>(this.apiUrl, payload)
      .pipe(catchError(this.handleError));
  }

  /**
   * PUT /api/todos/{id}
   */
  updateTodo(id: number, payload: UpdateTodoRequest): Observable<void> {
    return this.http
      .put<void>(`${this.apiUrl}/${id}`, payload)
      .pipe(catchError(this.handleError));
  }

  /**
   * DELETE /api/todos/{id}
   */
  deleteTodo(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  /**
   * PATCH /api/todos/{id}/toggle
   */
  toggleTodo(id: number): Observable<Todo> {
    return this.http
      .patch<Todo>(`${this.apiUrl}/${id}/toggle`, {})
      .pipe(catchError(this.handleError));
  }

  /**
   * Centralized error handler.
   */
  private handleError(error: any): Observable<never> {
    console.error('TodoService error:', error);

    let errorMessage = 'An unknown error occurred.';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Client error: ${error.error.message}`;
    } else if (error.status === 0) {
      errorMessage = 'Cannot connect to the API server. Is the backend running on http://localhost:5148?';
    } else if (error.status === 404) {
      errorMessage = 'Todo not found.';
    } else if (error.status === 500) {
      errorMessage = 'Server error. Check the backend console for details.';
    } else {
      errorMessage = `Error ${error.status}: ${error.message}`;
    }

    return throwError(() => new Error(errorMessage));
  }
}
