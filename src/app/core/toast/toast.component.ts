import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toast-stack" role="status" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast-item" [class.error]="toast.kind === 'error'">
          <i
            class="fa-solid"
            [class.fa-circle-check]="toast.kind === 'success'"
            [class.fa-circle-exclamation]="toast.kind === 'error'"
          ></i>
          <span>{{ toast.message }}</span>
          <button type="button" aria-label="Dismiss" (click)="toastService.dismiss(toast.id)">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .toast-stack {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 2000;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .toast-item {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 260px;
      max-width: 420px;
      padding: 12px 14px;
      border-left: 4px solid #2f9e44;
      border-radius: 4px;
      background: #fff;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      color: var(--text-strong);
      font-size: 14px;
    }
    .toast-item > i {
      color: #2f9e44;
    }
    .toast-item.error {
      border-left-color: var(--danger);
    }
    .toast-item.error > i {
      color: var(--danger);
    }
    span {
      flex: 1;
    }
    button {
      border: 0;
      background: none;
      color: var(--text-muted);
      cursor: pointer;
    }
  `,
})
export class ToastComponent {
  protected readonly toastService = inject(ToastService);
}
