import { Injectable, signal } from '@angular/core';
import { Observable, Subject } from 'rxjs';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

/**
 * ConfirmModalService — shows a styled confirmation modal instead of browser confirm().
 * Usage: this.confirmService.confirm({...}).subscribe(confirmed => { if (confirmed) ... });
 */
@Injectable({ providedIn: 'root' })
export class ConfirmModalService {
  isVisible = signal<boolean>(false);
  options = signal<ConfirmOptions | null>(null);

  private resultSubject = new Subject<boolean>();

  confirm(options: ConfirmOptions): Observable<boolean> {
    this.options.set(options);
    this.isVisible.set(true);
    return this.resultSubject.asObservable();
  }

  accept(): void {
    this.isVisible.set(false);
    this.resultSubject.next(true);
    this.resultSubject.complete();
    this.resultSubject = new Subject<boolean>();
  }

  reject(): void {
    this.isVisible.set(false);
    this.resultSubject.next(false);
    this.resultSubject.complete();
    this.resultSubject = new Subject<boolean>();
  }
}
