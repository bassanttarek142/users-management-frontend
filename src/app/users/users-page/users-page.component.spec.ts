import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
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

});
