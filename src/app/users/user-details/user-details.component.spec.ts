import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { UsersService } from '../users.service';
import { UserDetailsComponent } from './user-details.component';

describe('UserDetailsComponent', () => {
  let fixture: ComponentFixture<UserDetailsComponent>;
  let element: HTMLElement;

  async function setup(id: string): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [UserDetailsComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(UserDetailsComponent);
    fixture.componentRef.setInput('id', id);
    element = fixture.nativeElement;
    fixture.detectChanges();
  }

  it("shows the user's information with readable role names", async () => {
    await setup('u-021');

    expect(element.querySelector('h2')?.textContent).toContain('Yasmin Ehab');
    const chips = Array.from(element.querySelectorAll('.chip')).map((chip) => chip.textContent?.trim());
    expect(chips).toEqual(['Reviewer', 'Item creator']);
  });

  it('deactivates the user', async () => {
    await setup('u-001');
    const button = Array.from(element.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Deactivate'),
    )!;
    button.click();
    fixture.detectChanges();

    expect(TestBed.inject(UsersService).getById('u-001')?.isActive).toBeFalse();
    expect(element.textContent).toContain('Deactivated');
  });

  it('says so when the user does not exist', async () => {
    await setup('missing-id');
    expect(element.textContent).toContain('User not found');
  });
});
