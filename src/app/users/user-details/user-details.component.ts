import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../core/toast/toast.service';
import { AvatarComponent } from '../../shared/avatar/avatar.component';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { Gender, roleLabel } from '../user.model';
import { UsersService } from '../users.service';

@Component({
  selector: 'app-user-details',
  standalone: true,
  imports: [DatePipe, RouterLink, AvatarComponent, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-details.component.html',
  styleUrls: ['./user-details.component.css'],
})
export class UserDetailsComponent {
  private readonly usersService = inject(UsersService);
  private readonly toast = inject(ToastService);

  private readonly idState = signal('');
  /** Set from the `:id` route parameter. */
  @Input() set id(value: string) {
    this.idState.set(value);
  }

  protected readonly user = computed(() => this.usersService.getById(this.idState()));
  protected readonly roleLabels = computed(() => this.user()?.roles.map(roleLabel) ?? []);
  protected readonly categories = computed(() => {
    const user = this.user();
    return user ? [user.category1, user.category2, user.category3, user.category4].filter(Boolean) : [];
  });

  protected genderLabel(gender: Gender | null): string {
    return gender === Gender.Male ? 'Male' : gender === Gender.Female ? 'Female' : '-';
  }

  protected toggleActive(): void {
    const user = this.user();
    if (!user) {
      return;
    }
    this.usersService.setActive([user.id], !user.isActive);
    this.toast.success(`${user.fullName} was ${user.isActive ? 'deactivated' : 'activated'}.`);
  }
}
