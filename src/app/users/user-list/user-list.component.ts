import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, HostListener, Input, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../core/toast/toast.service';
import { AvatarComponent } from '../../shared/avatar/avatar.component';
import { UserFiltersComponent } from '../user-filters/user-filters.component';
import { Gender, User, UserStatus, roleLabel } from '../user.model';
import { EMPTY_FILTERS, UserFilters, filterUsers, hasActiveFilters } from '../user-utils';
import { UsersService } from '../users.service';

/** The users table. One component serves both tabs: `status` comes from the route data. */
@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [DatePipe, RouterLink, AvatarComponent, UserFiltersComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css'],
})
export class UserListComponent {
  private readonly usersService = inject(UsersService);
  private readonly toast = inject(ToastService);

  protected readonly statusState = signal<UserStatus>('active');
  @Input() set status(value: UserStatus) {
    this.statusState.set(value);
  }

  protected readonly filters = signal<UserFilters>(EMPTY_FILTERS);
  protected readonly hasFilters = computed(() => hasActiveFilters(this.filters()));

  /** Users of the current tab, before filtering. */
  protected readonly tabUsers = computed(() =>
    this.statusState() === 'active' ? this.usersService.activeUsers() : this.usersService.deactivatedUsers(),
  );
  protected readonly visibleUsers = computed(() => filterUsers(this.tabUsers(), this.filters()));

  private readonly selectedIds = signal<ReadonlySet<string>>(new Set());
  /** Only users that are still visible count as selected, so hidden rows are never changed by a bulk action. */
  protected readonly selectedUsers = computed(() =>
    this.visibleUsers().filter((user) => this.selectedIds().has(user.id)),
  );
  protected readonly allSelected = computed(
    () => this.visibleUsers().length > 0 && this.selectedUsers().length === this.visibleUsers().length,
  );
  protected readonly someSelected = computed(() => this.selectedUsers().length > 0 && !this.allSelected());

  protected readonly openMenuId = signal<string | null>(null);

  protected onFiltersChange(filters: UserFilters): void {
    this.filters.set(filters);
  }

  protected clearFilters(): void {
    this.filters.set(EMPTY_FILTERS);
  }

  protected isSelected(id: string): boolean {
    return this.selectedIds().has(id);
  }

  protected toggleOne(id: string, checked: boolean): void {
    this.selectedIds.update((ids) => {
      const next = new Set(ids);
      if (checked) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  }

  protected toggleAll(checked: boolean): void {
    this.selectedIds.set(checked ? new Set(this.visibleUsers().map((user) => user.id)) : new Set());
  }

  protected clearSelection(): void {
    this.selectedIds.set(new Set());
  }

  protected setActive(user: User, isActive: boolean): void {
    this.usersService.setActive([user.id], isActive);
    this.openMenuId.set(null);
    this.toast.success(`${user.fullName} was ${isActive ? 'activated' : 'deactivated'}.`);
  }

  protected setSelectedActive(isActive: boolean): void {
    const ids = this.selectedUsers().map((user) => user.id);
    this.usersService.setActive(ids, isActive);
    this.clearSelection();
    this.toast.success(
      `${ids.length} user${ids.length === 1 ? ' was' : 's were'} ${isActive ? 'activated' : 'deactivated'}.`,
    );
  }

  protected toggleMenu(id: string, event: Event): void {
    event.stopPropagation();
    this.openMenuId.update((current) => (current === id ? null : id));
  }

  @HostListener('document:click')
  @HostListener('document:keydown.escape')
  protected closeMenu(): void {
    this.openMenuId.set(null);
  }

  protected genderLabel(gender: Gender | null): string {
    return gender === Gender.Male ? 'Male' : gender === Gender.Female ? 'Female' : '-';
  }

  protected rolesSummary(user: User): string {
    return user.roles.length === 1 ? roleLabel(user.roles[0]) : `${user.roles.length} roles`;
  }

  protected rolesTitle(user: User): string {
    return user.roles.map(roleLabel).join(', ');
  }
}
