import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LayoutService } from '../layout.service';

interface NavItem {
  label: string;
  icon: string;
  /** Only the Users page is part of this task; the other items are placeholders. */
  route?: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
  host: {
    '(mouseenter)': 'hovered.set(true)',
    '(mouseleave)': 'hovered.set(false)',
  },
})
export class SidebarComponent {
  private readonly layout = inject(LayoutService);
  protected readonly hovered = signal(false);

  /** Open when pinned with the menu button, or while the mouse is over it. */
  readonly isOpen = computed(() => this.layout.sidebarPinned() || this.hovered());

  protected readonly sections: NavSection[] = [
    { title: 'Dashboard', items: [{ label: 'Dashboard', icon: 'fa-gauge-high' }] },
    {
      title: 'Items',
      items: [
        { label: 'Items', icon: 'fa-book' },
        { label: 'Items Checkup', icon: 'fa-clipboard-check' },
        { label: 'Exams', icon: 'fa-file-lines' },
        { label: 'Blueprints', icon: 'fa-file-code' },
      ],
    },
    {
      title: 'Organize',
      items: [
        { label: 'Subjects', icon: 'fa-layer-group' },
        { label: 'Modules', icon: 'fa-table-list' },
        { label: 'Groups', icon: 'fa-users' },
      ],
    },
    { title: 'Reporting', items: [{ label: 'Exam Reports', icon: 'fa-chart-column' }] },
    {
      title: 'Manage',
      items: [
        { label: 'Users', icon: 'fa-user', route: '/users' },
        { label: 'Connect LMS', icon: 'fa-plug' },
        { label: 'Test Centers', icon: 'fa-server' },
      ],
    },
  ];
}
