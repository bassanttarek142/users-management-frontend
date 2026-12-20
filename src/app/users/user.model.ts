/** Role keys as the Qorrect API returns them. */
export type Role =
  'Admin' | 'Manager' | 'Supervisor' | 'SubjectCreator' | 'Writer' | 'Teacher' | 'Reviewer' | 'Student';

export enum Gender {
  Male = 1,
  Female = 2,
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  mobileNumber: string | null;
  gender: Gender | null;
  birthDate: string | null;
  roles: Role[];
  isActive: boolean;
  isVerified: boolean;
  lastLogin: string | null;
  photoUrl: string | null;
  category1: string | null;
  category2: string | null;
  category3: string | null;
  category4: string | null;
  registerDate: string | null;
  subscriptionExpiryDate: string | null;
  registerCode: string | null;
  systemCode: string | null;
}

/** The data needed to create or update a user (everything the server would generate is left out). */
export type UserDraft = Omit<User, 'id' | 'fullName' | 'isActive' | 'isVerified' | 'lastLogin'>;

export type UserStatus = 'active' | 'deactivated';

/** Order and labels match the roles shown in the Qorrect UI. */
export const ROLE_OPTIONS: ReadonlyArray<{ value: Role; label: string }> = [
  { value: 'Admin', label: 'System admin' },
  { value: 'Manager', label: 'Exam manager' },
  { value: 'Supervisor', label: 'Supervisor' },
  { value: 'SubjectCreator', label: 'Subject creator' },
  { value: 'Writer', label: 'Item creator' },
  { value: 'Teacher', label: 'Exam creator' },
  { value: 'Reviewer', label: 'Reviewer' },
  { value: 'Student', label: 'Examinee' },
];

/** An examinee cannot hold any other role. */
export const EXAMINEE_ROLE: Role = 'Student';

export function roleLabel(role: Role): string {
  return ROLE_OPTIONS.find((option) => option.value === role)?.label ?? role;
}
