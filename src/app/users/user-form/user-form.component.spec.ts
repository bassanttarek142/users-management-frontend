import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { UsersService } from '../users.service';
import { UserFormComponent } from './user-form.component';

describe('UserFormComponent', () => {
  let fixture: ComponentFixture<UserFormComponent>;
  let element: HTMLElement;
  let service: UsersService;
  let navigate: jasmine.Spy;

  const input = (id: string) => element.querySelector<HTMLInputElement>(`#${id}`)!;
  const type = (id: string, value: string) => {
    const field = input(id);
    field.value = value;
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(new Event('blur'));
  };
  const roleBox = (label: string) =>
    Array.from(element.querySelectorAll<HTMLLabelElement>('.roles label'))
      .find((l) => l.textContent?.trim() === label)!
      .querySelector('input')!;
  const save = () => {
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  };
  const errors = () => Array.from(element.querySelectorAll('.error-message')).map((e) => e.textContent?.trim());

  async function setup(id?: string): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [UserFormComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    service = TestBed.inject(UsersService);
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(UserFormComponent);
    if (id) {
      fixture.componentRef.setInput('id', id);
    }
    element = fixture.nativeElement;
    fixture.detectChanges();
  }

  function fillValidUser(): void {
    type('first-name', 'Test');
    type('last-name', 'User');
    type('email', 'test.user@example.com');
    roleBox('Reviewer').click();
    type('password', 'secret-123');
    type('confirm-password', 'secret-123');
    fixture.detectChanges();
  }

  it('shows the required errors when saving an empty form', async () => {
    await setup();
    save();

    expect(errors()).toContain('This field is required');
    expect(element.textContent).toContain('At least one role is required');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('creates the user and goes back to the list', async () => {
    await setup();
    const before = service.users().length;
    fillValidUser();
    save();

    expect(service.users().length).toBe(before + 1);
    const created = service.users()[0];
    expect(created.fullName).toBe('Test User');
    expect(created.roles).toEqual(['Reviewer']);
    expect(navigate).toHaveBeenCalledWith(['/users/active']);
  });

  it('rejects an email that another user already has', async () => {
    await setup();
    type('email', 'MONA.ADEL@example.com');
    fixture.detectChanges();

    expect(errors()).toContain('A user with this email already exists');
  });

  it('only allows the examinee role on its own', async () => {
    await setup();
    roleBox('Reviewer').click();
    fixture.detectChanges();
    roleBox('Examinee').click();
    fixture.detectChanges();

    expect(roleBox('Reviewer').checked).toBeFalse();
    expect(roleBox('Reviewer').disabled).toBeTrue();
    expect(element.textContent).toContain("Another role can't be selected when the examinee role is checked");
  });

  it('reports when the passwords do not match', async () => {
    await setup();
    type('password', 'secret-123');
    type('confirm-password', 'secret-456');
    fixture.detectChanges();

    expect(errors()).toContain('Passwords do not match');
  });

  it('fills both password fields with a strong generated password', async () => {
    await setup();
    const generate = Array.from(element.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Generate Password'),
    )!;
    generate.click();
    fixture.detectChanges();

    const password = input('password').value;
    expect(password.length).toBe(12);
    expect(input('confirm-password').value).toBe(password);
    expect(password).toMatch(/[a-z]/);
    expect(password).toMatch(/[A-Z]/);
    expect(password).toMatch(/[0-9]/);
  });

  it('turns the password fields off when the system generates the password', async () => {
    await setup();
    element.querySelector<HTMLInputElement>('input[formControlName="autoGenerate"]')!.click();
    fixture.detectChanges();

    expect(input('password').disabled).toBeTrue();
    expect(input('confirm-password').disabled).toBeTrue();
  });

  it('edits an existing user without asking for a password', async () => {
    await setup('u-002');
    expect(element.querySelector('h1')?.textContent).toContain('Edit User');
    expect(input('first-name').value).toBe('Mona');
    expect(element.textContent).not.toContain('Confirm Password');

    type('last-name', 'Adel-Hassan');
    save();

    expect(service.getById('u-002')?.fullName).toBe('Mona Adel-Hassan');
    expect(navigate).toHaveBeenCalledWith(['/users', 'u-002']);
  });

  it('sends the user back to the list when editing a user that does not exist', async () => {
    await setup('missing-id');
    expect(navigate).toHaveBeenCalledWith(['/users']);
  });
});
