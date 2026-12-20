import { Injectable, signal } from '@angular/core';

/** Shared layout state: the hamburger button in the site header pins the sidebar open or closed. */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  readonly sidebarPinned = signal(false);

  toggleSidebar(): void {
    this.sidebarPinned.update((pinned) => !pinned);
  }
}
