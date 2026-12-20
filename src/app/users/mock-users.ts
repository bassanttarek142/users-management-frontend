import { Gender, Role, User } from './user.model';

/**
 * Demo data shaped like the users returned by the backend API.
 * Every name, email and phone number here is made up (emails use the reserved example.com domain).
 */
type MockUserInput = Pick<User, 'id' | 'firstName' | 'lastName'> & Partial<User>;

function mockUser(input: MockUserInput): User {
  const { firstName, lastName } = input;
  return {
    fullName: `${firstName} ${lastName}`,
    email: `${firstName}.${lastName}@example.com`.toLowerCase(),
    mobileNumber: null,
    gender: null,
    birthDate: null,
    roles: ['Student'],
    isActive: true,
    isVerified: false,
    lastLogin: null,
    photoUrl: null,
    category1: null,
    category2: null,
    category3: null,
    category4: null,
    registerDate: null,
    subscriptionExpiryDate: null,
    registerCode: null,
    systemCode: null,
    ...input,
  };
}

const ALL_STAFF_ROLES: Role[] = ['Admin', 'Manager', 'Supervisor', 'SubjectCreator', 'Writer', 'Teacher', 'Reviewer'];
const { Male, Female } = Gender;

export const MOCK_USERS: User[] = [
  mockUser({
    id: 'u-001',
    firstName: 'Ahmed',
    lastName: 'Hassan',
    gender: Male,
    isVerified: true,
    mobileNumber: '01000000001',
    lastLogin: '2024-07-10T08:31:31Z',
    category1: 'Group A',
  }),
  mockUser({
    id: 'u-002',
    firstName: 'Mona',
    lastName: 'Adel',
    gender: Female,
    isVerified: true,
    lastLogin: '2024-07-09T09:36:37Z',
    category1: 'Group A',
  }),
  mockUser({ id: 'u-003', firstName: 'Omar', lastName: 'Khaled', gender: Male }),
  mockUser({
    id: 'u-004',
    firstName: 'Salma',
    lastName: 'Youssef',
    gender: Female,
    isVerified: true,
    mobileNumber: '01000000004',
    lastLogin: '2024-07-08T13:05:00Z',
  }),
  mockUser({ id: 'u-005', firstName: 'Youssef', lastName: 'Ibrahim', gender: Male, category1: 'Group B' }),
  mockUser({
    id: 'u-006',
    firstName: 'Nour',
    lastName: 'Samir',
    gender: Female,
    isVerified: true,
    lastLogin: '2024-06-30T10:12:00Z',
  }),
  mockUser({ id: 'u-007', firstName: 'Laila', lastName: 'Mahmoud', gender: Female }),
  mockUser({ id: 'u-008', firstName: 'Karim', lastName: 'Fathy', gender: Male, mobileNumber: '01000000008' }),
  mockUser({
    id: 'u-009',
    firstName: 'Hana',
    lastName: 'Mostafa',
    gender: Female,
    isVerified: true,
    lastLogin: '2024-07-01T07:45:00Z',
  }),
  mockUser({ id: 'u-010', firstName: 'Mariam', lastName: 'Tarek', gender: Female }),
  mockUser({ id: 'u-011', firstName: 'Ali', lastName: 'Mansour', gender: Male, isVerified: true }),
  mockUser({ id: 'u-012', firstName: 'Farida', lastName: 'Sherif', gender: Female }),
  mockUser({ id: 'u-013', firstName: 'Amr', lastName: 'Zaki' }),
  mockUser({ id: 'u-014', firstName: 'Jana', lastName: 'Hesham', gender: Female, category1: 'Group B' }),
  mockUser({
    id: 'u-015',
    firstName: 'Mostafa',
    lastName: 'Gamal',
    gender: Male,
    roles: ['Teacher'],
    isVerified: true,
    lastLogin: '2024-07-10T11:20:00Z',
  }),
  mockUser({
    id: 'u-016',
    firstName: 'Rania',
    lastName: 'Fouad',
    gender: Female,
    roles: ['Writer'],
    isVerified: true,
    lastLogin: '2024-07-10T08:00:00Z',
  }),
  mockUser({
    id: 'u-017',
    firstName: 'Tamer',
    lastName: 'Nabil',
    gender: Male,
    roles: ['Reviewer'],
    mobileNumber: '01000000017',
  }),
  mockUser({
    id: 'u-018',
    firstName: 'Dina',
    lastName: 'Saeed',
    gender: Female,
    roles: ['SubjectCreator'],
    isVerified: true,
  }),
  mockUser({
    id: 'u-019',
    firstName: 'Hossam',
    lastName: 'Reda',
    gender: Male,
    roles: ['Supervisor'],
    lastLogin: '2024-07-05T15:30:00Z',
  }),
  mockUser({
    id: 'u-020',
    firstName: 'Sara',
    lastName: 'Wael',
    gender: Female,
    roles: ['Manager'],
    isVerified: true,
    lastLogin: '2024-07-09T12:00:00Z',
  }),
  mockUser({
    id: 'u-021',
    firstName: 'Yasmin',
    lastName: 'Ehab',
    gender: Female,
    roles: ['Reviewer', 'Writer'],
    isVerified: true,
  }),
  mockUser({
    id: 'u-022',
    firstName: 'System',
    lastName: 'Admin',
    email: 'admin@example.com',
    roles: ALL_STAFF_ROLES,
    isVerified: true,
    lastLogin: '2024-07-10T09:00:00Z',
  }),
  mockUser({ id: 'u-023', firstName: 'Khaled', lastName: 'Samy', gender: Male, isActive: false }),
  mockUser({ id: 'u-024', firstName: 'Nada', lastName: 'Ashraf', gender: Female, isActive: false, isVerified: true }),
  mockUser({ id: 'u-025', firstName: 'Sherif', lastName: 'Lotfy', gender: Male, roles: ['Writer'], isActive: false }),
];
