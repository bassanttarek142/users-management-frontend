import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { UsersService } from '../users.service';
import { UserListComponent } from './user-list.component';

describe('UserListComponent', () => {
  let fixture: ComponentFixture<UserListComponent>;
  let service: UsersService;
  let element: HTMLElement;

  const rows = () => element.querySelectorAll('.user-item');
  const rowCheckboxes = () =>
    Array.from(element.querySelectorAll<HTMLInputElement>('.user-item input[type="checkbox"]'));
  const search = (text: string) => {
    const input = element.querySelector<HTMLInputElement>('#user-search')!;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };

  async function setup(status: 'active' | 'deactivated'): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [UserListComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    service = TestBed.inject(UsersService);
    fixture = TestBed.createComponent(UserListComponent);
    fixture.componentRef.setInput('status', status);
    element = fixture.nativeElement;
    fixture.detectChanges();
    await fixture.whenStable();
  }

  it('shows only active users on the active tab', async () => {
    await setup('active');
    expect(rows().length).toBe(service.activeUsers().length);
    expect(element.querySelector('.showing')?.textContent).toContain(
      `Showing ${service.activeUsers().length} of ${service.activeUsers().length}`,
    );
  });

  it('shows only deactivated users on the deactivated tab', async () => {
    await setup('deactivated');
    expect(rows().length).toBe(service.deactivatedUsers().length);
  });

  it('filters by name and updates the count', async () => {
    await setup('active');
    search('mona');

    expect(rows().length).toBe(1);
    expect(rows()[0].textContent).toContain('Mona Adel');
    expect(element.querySelector('.showing')?.textContent).toContain(`Showing 1 of ${service.activeUsers().length}`);
  });

  it('keeps initials on the avatars after filtering', async () => {
    await setup('active');
    search('mona');

    expect(rows()[0].querySelector('app-avatar')?.textContent?.trim()).toBe('MA');
  });

  it('shows an empty state with a way to clear the filters', async () => {
    await setup('active');
    search('nobody-has-this-name');

    expect(rows().length).toBe(0);
    const clear = element.querySelector<HTMLButtonElement>('.empty-state button')!;
    clear.click();
    fixture.detectChanges();
    expect(rows().length).toBe(service.activeUsers().length);
  });

  it('selects all rows and deactivates them in one go', async () => {
    await setup('active');
    search('example.com'); // matches every user
    const activeBefore = service.activeUsers().length;

    const selectAll = element.querySelector<HTMLInputElement>('.header-row input[type="checkbox"]')!;
    selectAll.click();
    fixture.detectChanges();
    expect(rowCheckboxes().every((box) => box.checked)).toBeTrue();
    expect(element.querySelector('.bulk-bar')?.textContent).toContain(`${activeBefore} selected`);

    element.querySelector<HTMLButtonElement>('.bulk-bar .btn-danger')!.click();
    fixture.detectChanges();
    expect(service.activeUsers().length).toBe(0);
    expect(rows().length).toBe(0);
  });

  it('deactivates a single user from the row menu', async () => {
    await setup('active');
    const firstUser = service.activeUsers()[0];

    element.querySelector<HTMLButtonElement>('.menu-button')!.click();
    fixture.detectChanges();
    const deactivate = Array.from(element.querySelectorAll<HTMLButtonElement>('.menu-content button')).find((b) =>
      b.textContent?.includes('Deactivate'),
    )!;
    deactivate.click();
    fixture.detectChanges();

    expect(service.getById(firstUser.id)?.isActive).toBeFalse();
    expect(element.querySelector('.menu-content')).toBeNull();
  });

  it('closes the row menu when clicking elsewhere', async () => {
    await setup('active');
    element.querySelector<HTMLButtonElement>('.menu-button')!.click();
    fixture.detectChanges();
    expect(element.querySelector('.menu-content')).not.toBeNull();

    document.body.click();
    fixture.detectChanges();
    expect(element.querySelector('.menu-content')).toBeNull();
  });
});
