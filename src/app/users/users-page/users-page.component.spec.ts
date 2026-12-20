import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ToastService } from '../../core/toast/toast.service';
import { UsersService } from '../users.service';
import { UsersPageComponent } from './users-page.component';

describe('UsersPageComponent', () => {
  let fixture: ComponentFixture<UsersPageComponent>;
  let service: UsersService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UsersPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(UsersPageComponent);
    service = TestBed.inject(UsersService);
    fixture.detectChanges();
  });

  it('shows the total and the count on each tab', () => {
    const text: string = fixture.nativeElement.textContent;
    expect(text).toContain(`Users (${service.users().length})`);
    expect(text).toContain(`Active ${service.activeUsers().length}`);
    expect(text).toContain(`Deactivated ${service.deactivatedUsers().length}`);
  });

  it('imports users from a CSV file', async () => {
    const toast = spyOn(TestBed.inject(ToastService), 'success');
    const before = service.users().length;
    const csv = 'firstName,lastName,email,role\nNew,Person,new.person@example.com,Examinee\n';
    const input = { files: [new File([csv], 'users.csv')], value: 'users.csv' } as unknown as HTMLInputElement;

    await fixture.componentInstance.importUsers(input);

    expect(service.users().length).toBe(before + 1);
    expect(toast).toHaveBeenCalledWith('Imported 1 user.');
  });
});
