import { Gender, Role, User, UserDraft } from './user.model';

export interface UserFilters {
  search: string;
  gender: '' | 'male' | 'female';
  role: '' | Role;
  verification: '' | 'verified' | 'not-verified';
}

export const EMPTY_FILTERS: UserFilters = { search: '', gender: '', role: '', verification: '' };

export function hasActiveFilters(filters: UserFilters): boolean {
  return Object.values(filters).some((value) => value !== '');
}

export function filterUsers(users: readonly User[], filters: UserFilters): User[] {
  const search = filters.search.trim().toLowerCase();

  return users.filter((user) => {
    const matchesSearch =
      !search || user.fullName.toLowerCase().includes(search) || user.email.toLowerCase().includes(search);

    const matchesGender =
      !filters.gender ||
      (filters.gender === 'male' && user.gender === Gender.Male) ||
      (filters.gender === 'female' && user.gender === Gender.Female);

    const matchesRole = !filters.role || user.roles.includes(filters.role);

    const matchesVerification =
      !filters.verification ||
      (filters.verification === 'verified' && user.isVerified) ||
      (filters.verification === 'not-verified' && !user.isVerified);

    return matchesSearch && matchesGender && matchesRole && matchesVerification;
  });
}

export function emptyDraft(): UserDraft {
  return {
    firstName: '',
    lastName: '',
    email: '',
    mobileNumber: null,
    gender: null,
    birthDate: null,
    roles: [],
    photoUrl: null,
    category1: null,
    category2: null,
    category3: null,
    category4: null,
    registerDate: null,
    subscriptionExpiryDate: null,
    registerCode: null,
    systemCode: null,
  };
}

/** A random password with lower and upper case letters, digits and symbols, using the browser's secure random generator. */
export function generatePassword(length = 12): string {
  const sets = ['abcdefghijkmnopqrstuvwxyz', 'ABCDEFGHJKLMNPQRSTUVWXYZ', '23456789', '!@#$%&*?'];
  const all = sets.join('');
  const random = new Uint32Array(length);
  crypto.getRandomValues(random);

  // One character from each set guarantees every kind is present; the rest come from all sets.
  const chars = Array.from(random, (value, i) => {
    const source = i < sets.length ? sets[i] : all;
    return source[value % source.length];
  });

  // Shuffle so the guaranteed characters are not always at the start.
  const order = new Uint32Array(length);
  crypto.getRandomValues(order);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = order[i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}
