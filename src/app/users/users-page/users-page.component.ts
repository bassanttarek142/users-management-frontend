import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ToastService } from '../../core/toast/toast.service';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { parseUsersCsv } from '../user-utils';
import { UsersService } from '../users.service';

/** The Users page: header with the actions, the Active / Deactivated tabs, and the selected tab below. */
@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './users-page.component.html',
  styleUrls: ['./users-page.component.css'],
})
export class UsersPageComponent {
  protected readonly usersService = inject(UsersService);
  private readonly toast = inject(ToastService);

  async importUsers(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = ''; // lets the same file be chosen again
    if (!file) {
      return;
    }

    const { users, errors } = parseUsersCsv(await file.text());
    const added = this.usersService.createMany(users);
    const skipped = errors.length + (users.length - added);

    if (added === 0) {
      this.toast.error(errors[0] ?? 'No new users found in the file (their emails may already exist).');
    } else {
      this.toast.success(`Imported ${added} user${added === 1 ? '' : 's'}${skipped ? `, skipped ${skipped}` : ''}.`);
    }
  }
}
