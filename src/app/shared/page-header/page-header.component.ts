import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** The white bar under the site header with the page title on the left and the page actions (projected) on the right. */
@Component({
  selector: 'app-page-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="page-header">
      <h1>{{ title }}</h1>
      <div class="page-actions">
        <ng-content />
      </div>
    </header>
  `,
  styles: `
    .page-header {
      position: sticky;
      top: var(--site-header-height);
      z-index: 100;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      min-height: 70px;
      padding: 15px 20px;
      background-color: #fff;
      border-bottom: 3px solid #e0e0e0;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    h1 {
      margin: 0;
      font-size: 14px;
      font-weight: 700;
      color: var(--text-strong);
    }
    .page-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
  `,
})
export class PageHeaderComponent {
  @Input({ required: true }) title = '';
}
