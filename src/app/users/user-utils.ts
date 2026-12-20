import { Gender, ROLE_OPTIONS, Role, User, UserDraft } from './user.model';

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

export interface CsvImportResult {
  users: UserDraft[];
  errors: string[];
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Reads users from CSV text. The first line must be a header with at least
 * `firstName,lastName,email`. Optional columns: `mobileNumber`, `gender` (male/female)
 * and `role` (a role key or label, e.g. `Student` or `Examinee`; several roles separated by `|`).
 */
export function parseUsersCsv(text: string): CsvImportResult {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  const result: CsvImportResult = { users: [], errors: [] };

  if (lines.length === 0) {
    result.errors.push('The file is empty.');
    return result;
  }

  const header = lines[0].split(',').map((cell) => cell.trim().toLowerCase());
  const column = (name: string) => header.indexOf(name.toLowerCase());
  const missing = ['firstName', 'lastName', 'email'].filter((name) => column(name) === -1);
  if (missing.length > 0) {
    result.errors.push(`Missing column(s): ${missing.join(', ')}.`);
    return result;
  }

  lines.slice(1).forEach((line, index) => {
    const rowNumber = index + 2;
    const cells = line.split(',').map((cell) => cell.trim());
    const cell = (name: string) => (column(name) === -1 ? '' : (cells[column(name)] ?? ''));

    const firstName = cell('firstName');
    const lastName = cell('lastName');
    const email = cell('email');
    if (!firstName || !lastName) {
      result.errors.push(`Row ${rowNumber}: first and last name are required.`);
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      result.errors.push(`Row ${rowNumber}: "${email}" is not a valid email.`);
      return;
    }

    const roles = parseRoles(cell('role'));
    if (roles === null) {
      result.errors.push(`Row ${rowNumber}: unknown role "${cell('role')}".`);
      return;
    }

    const gender = cell('gender').toLowerCase();
    result.users.push({
      ...emptyDraft(),
      firstName,
      lastName,
      email,
      mobileNumber: cell('mobileNumber') || null,
      gender: gender === 'male' ? Gender.Male : gender === 'female' ? Gender.Female : null,
      roles,
    });
  });

  return result;
}

/** Returns the roles in a CSV cell, `['Student']` for an empty cell, or null if a role is unknown. */
function parseRoles(value: string): Role[] | null {
  if (!value) {
    return ['Student'];
  }
  const roles: Role[] = [];
  for (const part of value.split('|')) {
    const name = part.trim().toLowerCase();
    const option = ROLE_OPTIONS.find((o) => o.value.toLowerCase() === name || o.label.toLowerCase() === name);
    if (!option) {
      return null;
    }
    roles.push(option.value);
  }
  return roles;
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
