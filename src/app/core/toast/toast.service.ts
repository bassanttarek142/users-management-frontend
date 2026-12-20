import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  message: string;
  kind: 'success' | 'error';
}

/** Short messages shown in the corner after an action, e.g. "User created". */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  private readonly toastsState = signal<Toast[]>([]);
  readonly toasts = this.toastsState.asReadonly();

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  dismiss(id: number): void {
    this.toastsState.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }

  private show(message: string, kind: Toast['kind']): void {
    const toast: Toast = { id: this.nextId++, message, kind };
    this.toastsState.update((toasts) => [...toasts, toast]);
    setTimeout(() => this.dismiss(toast.id), 4000);
  }
}
