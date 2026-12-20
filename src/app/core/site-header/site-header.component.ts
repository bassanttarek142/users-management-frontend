import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarComponent } from '../../shared/avatar/avatar.component';
import { LayoutService } from '../layout.service';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './site-header.component.html',
  styleUrls: ['./site-header.component.css'],
})
export class SiteHeaderComponent {
  protected readonly layout = inject(LayoutService);
  protected readonly currentUserName = 'Bassant Tarek';
}
