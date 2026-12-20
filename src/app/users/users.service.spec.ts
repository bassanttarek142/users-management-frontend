import { TestBed } from '@angular/core/testing';
import { emptyDraft } from './user-utils';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(() => {
    service = TestBed.inject(UsersService);
  });

  it('splits users into active and deactivated', () => {
    const total = service.users().length;
    expect(service.activeUsers().length + service.deactivatedUsers().length).toBe(total);
    expect(service.deactivatedUsers().every((user) => !user.isActive)).toBeTrue();
  });

  it('moves users between the lists when they are (de)activated', () => {
    const [first, second] = service.activeUsers();
    const activeBefore = service.activeUsers().length;

    service.setActive([first.id, second.id], false);
    expect(service.activeUsers().length).toBe(activeBefore - 2);
    expect(service.deactivatedUsers().map((user) => user.id)).toContain(first.id);

    service.setActive([first.id], true);
    expect(service.getById(first.id)?.isActive).toBeTrue();
  });

  it('creates an active, unverified user at the top of the list', () => {
    const user = service.create({
      ...emptyDraft(),
      firstName: ' New ',
      lastName: 'Person',
      email: 'new@example.com',
      roles: ['Student'],
    });

    expect(service.users()[0]).toBe(user);
    expect(user.id).toBeTruthy();
    expect(user.fullName).toBe('New Person');
    expect(user.isActive).toBeTrue();
    expect(user.isVerified).toBeFalse();
  });

  it('updates a user and recomputes the full name', () => {
    const user = service.activeUsers()[0];
    service.update(user.id, {
      ...emptyDraft(),
      firstName: 'Changed',
      lastName: 'Name',
      email: user.email,
      roles: user.roles,
    });

    expect(service.getById(user.id)?.fullName).toBe('Changed Name');
  });

  it('finds existing emails regardless of case, except for the user being edited', () => {
    const user = service.users()[0];
    expect(service.emailExists(user.email.toUpperCase())).toBeTrue();
    expect(service.emailExists(user.email, user.id)).toBeFalse();
    expect(service.emailExists('nobody@example.com')).toBeFalse();
  });

  it('skips duplicate emails when creating many users', () => {
    const existing = service.users()[0].email;
    const added = service.createMany([
      { ...emptyDraft(), firstName: 'A', lastName: 'B', email: existing, roles: ['Student'] },
      { ...emptyDraft(), firstName: 'C', lastName: 'D', email: 'c.d@example.com', roles: ['Student'] },
    ]);

    expect(added).toBe(1);
  });
});
