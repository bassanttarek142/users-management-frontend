import { Gender, User } from './user.model';
import { EMPTY_FILTERS, filterUsers, generatePassword, hasActiveFilters, parseUsersCsv } from './user-utils';
import { MOCK_USERS } from './mock-users';

describe('user utils', () => {
  const users: User[] = MOCK_USERS;

  describe('filterUsers', () => {
    it('returns everyone when no filter is set', () => {
      expect(filterUsers(users, EMPTY_FILTERS).length).toBe(users.length);
    });

    it('searches names and emails, ignoring case and spaces around the text', () => {
      expect(filterUsers(users, { ...EMPTY_FILTERS, search: '  MONA ' }).map((u) => u.fullName)).toEqual(['Mona Adel']);
      expect(filterUsers(users, { ...EMPTY_FILTERS, search: 'admin@' }).map((u) => u.fullName)).toEqual([
        'System Admin',
      ]);
    });

    it('filters by gender', () => {
      const women = filterUsers(users, { ...EMPTY_FILTERS, gender: 'female' });
      expect(women.length).toBeGreaterThan(0);
      expect(women.every((u) => u.gender === Gender.Female)).toBeTrue();
    });

    it('filters by every role key, not only examinee', () => {
      expect(filterUsers(users, { ...EMPTY_FILTERS, role: 'Writer' }).map((u) => u.fullName)).toEqual([
        'Rania Fouad',
        'Yasmin Ehab',
        'System Admin',
        'Sherif Lotfy',
      ]);
      expect(filterUsers(users, { ...EMPTY_FILTERS, role: 'Admin' }).map((u) => u.fullName)).toEqual(['System Admin']);
    });

    it('filters by verification', () => {
      const notVerified = filterUsers(users, { ...EMPTY_FILTERS, verification: 'not-verified' });
      expect(notVerified.every((u) => !u.isVerified)).toBeTrue();
    });

    it('combines filters', () => {
      const result = filterUsers(users, { search: '', gender: 'female', role: 'Reviewer', verification: 'verified' });
      expect(result.map((u) => u.fullName)).toEqual(['Yasmin Ehab']);
    });
  });

  it('knows when any filter is set', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBeFalse();
    expect(hasActiveFilters({ ...EMPTY_FILTERS, role: 'Student' })).toBeTrue();
  });

  describe('parseUsersCsv', () => {
    it('reads valid rows and maps role labels and gender', () => {
      const csv = [
        'firstName,lastName,email,mobileNumber,gender,role',
        'Ola,Samy,ola@example.com,01000000099,female,Examinee',
        'Adam,Nour,adam@example.com,,male,Reviewer|Item creator',
      ].join('\n');

      const { users: parsed, errors } = parseUsersCsv(csv);

      expect(errors).toEqual([]);
      expect(parsed.length).toBe(2);
      expect(parsed[0]).toEqual(
        jasmine.objectContaining({
          firstName: 'Ola',
          gender: Gender.Female,
          roles: ['Student'],
          mobileNumber: '01000000099',
        }),
      );
      expect(parsed[1]).toEqual(
        jasmine.objectContaining({ gender: Gender.Male, roles: ['Reviewer', 'Writer'], mobileNumber: null }),
      );
    });

    it('defaults to the examinee role', () => {
      const { users: parsed } = parseUsersCsv('firstName,lastName,email\nA,B,a.b@example.com');
      expect(parsed[0].roles).toEqual(['Student']);
    });

    it('reports bad rows and keeps the good ones', () => {
      const csv =
        'firstName,lastName,email,role\nA,B,not-an-email,\n,B,x@example.com,\nC,D,c@example.com,Wizard\nE,F,e@example.com,';
      const { users: parsed, errors } = parseUsersCsv(csv);

      expect(parsed.length).toBe(1);
      expect(errors.length).toBe(3);
      expect(errors[0]).toContain('Row 2');
    });

    it('requires the name and email columns', () => {
      expect(parseUsersCsv('name,email\nA,a@example.com').errors[0]).toContain('firstName, lastName');
      expect(parseUsersCsv('').errors[0]).toContain('empty');
    });
  });

  it('generates passwords with every kind of character', () => {
    for (let i = 0; i < 20; i++) {
      const password = generatePassword();
      expect(password.length).toBe(12);
      expect(password).toMatch(/[a-z]/);
      expect(password).toMatch(/[A-Z]/);
      expect(password).toMatch(/[0-9]/);
      expect(password).toMatch(/[!@#$%&*?]/);
    }
  });
});
