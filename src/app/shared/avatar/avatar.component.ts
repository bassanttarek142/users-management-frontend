import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

const AVATAR_COLORS = ['#ffadad', '#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff', '#a0c4ff', '#bdb2ff', '#ffc6ff'];

/** First letter of the first and last word: "Mona Adel" -> "MA". */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return '';
  }
  const last = words.length > 1 ? words[words.length - 1].charAt(0) : '';
  return `${words[0].charAt(0)}${last}`.toUpperCase();
}

/** Picks a color from a stable seed (like the user id), so a user keeps the same color on every render and on the server. */
export function avatarColor(seed: string): string {
  let hash = 0;
  for (const char of seed) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

@Component({
  selector: 'app-avatar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (photoUrl) {
      <img class="avatar" [src]="photoUrl" [alt]="name" [style.width.px]="size" [style.height.px]="size" />
    } @else {
      <span
        class="avatar"
        aria-hidden="true"
        [style.width.px]="size"
        [style.height.px]="size"
        [style.font-size.px]="size * 0.38"
        [style.background-color]="color"
        >{{ initials }}</span
      >
    }
  `,
  styles: `
    :host {
      display: inline-flex;
    }
    .avatar {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      object-fit: cover;
      color: #3b4352;
      font-weight: 600;
      flex-shrink: 0;
    }
  `,
})
export class AvatarComponent {
  @Input({ required: true }) name = '';
  /** Used to choose the background color; defaults to the name. */
  @Input() seed = '';
  @Input() photoUrl: string | null = null;
  @Input() size = 40;

  get initials(): string {
    return getInitials(this.name);
  }

  get color(): string {
    return avatarColor(this.seed || this.name);
  }
}
