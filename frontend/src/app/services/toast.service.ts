import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
  title?: string;
}

/**
 * ToastService — manages app-wide toast notifications.
 * Shows non-blocking messages at the top-right that auto-dismiss after 3.5s.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;

  toasts = signal<Toast[]>([]);

  show(message: string, type: ToastType = 'info', title?: string): void {
    const id = this.nextId++;
    this.toasts.update(list => [...list, { id, type, message, title }]);
    setTimeout(() => this.dismiss(id), 3500);
  }

  success(message: string, title = 'Success'): void {
    this.show(message, 'success', title);
  }

  error(message: string, title = 'Error'): void {
    this.show(message, 'error', title);
  }

  warning(message: string, title = 'Warning'): void {
    this.show(message, 'warning', title);
  }

  info(message: string, title = 'Info'): void {
    this.show(message, 'info', title);
  }

  dismiss(id: number): void {
    this.toasts.update(list => list.filter(t => t.id !== id));
  }
}
