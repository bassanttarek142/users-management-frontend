import { Injectable, computed, signal } from '@angular/core';
import { MOCK_USERS } from './mock-users';
import { User, UserDraft } from './user.model';

/**
 * Keeps the list of users in memory and is the one place that changes it.
 * Components read the signals below, so every view updates as soon as the list changes.
 * Connected to the backend, these methods would call its API instead.
 */
@Injectable({ providedIn: 'root' })
export class UsersService {
  private readonly usersState = signal<User[]>(MOCK_USERS.map((user) => ({ ...user })));

  readonly users = this.usersState.asReadonly();
  readonly activeUsers = computed(() => this.usersState().filter((user) => user.isActive));
  readonly deactivatedUsers = computed(() => this.usersState().filter((user) => !user.isActive));

  getById(id: string): User | undefined {
    return this.usersState().find((user) => user.id === id);
  }

  emailExists(email: string, exceptId?: string): boolean {
    const normalized = email.trim().toLowerCase();
    return this.usersState().some((user) => user.id !== exceptId && user.email.toLowerCase() === normalized);
  }

  create(draft: UserDraft): User {
    const user: User = {
      ...draft,
      id: createId(),
      fullName: fullName(draft),
      isActive: true,
      isVerified: false,
      lastLogin: null,
    };
    this.usersState.update((users) => [user, ...users]);
    return user;
  }

  /** Adds the drafts whose email is not taken yet; returns how many were added. */
  createMany(drafts: UserDraft[]): number {
    let added = 0;
    for (const draft of drafts) {
      if (!this.emailExists(draft.email)) {
        this.create(draft);
        added++;
      }
    }
    return added;
  }

  update(id: string, draft: UserDraft): void {
    this.usersState.update((users) =>
      users.map((user) => (user.id === id ? { ...user, ...draft, fullName: fullName(draft) } : user)),
    );
  }

  setActive(ids: readonly string[], isActive: boolean): void {
    const targets = new Set(ids);
    this.usersState.update((users) => users.map((user) => (targets.has(user.id) ? { ...user, isActive } : user)));
  }
}

function fullName(draft: Pick<UserDraft, 'firstName' | 'lastName'>): string {
  return `${draft.firstName.trim()} ${draft.lastName.trim()}`;
}

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
