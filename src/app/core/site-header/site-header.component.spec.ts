import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LayoutService } from '../layout.service';
import { SiteHeaderComponent } from './site-header.component';

describe('SiteHeaderComponent', () => {
  let fixture: ComponentFixture<SiteHeaderComponent>;
  let layout: LayoutService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiteHeaderComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SiteHeaderComponent);
    layout = TestBed.inject(LayoutService);
    fixture.detectChanges();
  });

  it('toggles the sidebar when the menu button is clicked', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.menu-toggle');

    button.click();
    fixture.detectChanges();
    expect(layout.sidebarPinned()).toBeTrue();
    expect(button.getAttribute('aria-expanded')).toBe('true');

    button.click();
    expect(layout.sidebarPinned()).toBeFalse();
  });

  it('shows the signed-in user name', () => {
    expect(fixture.nativeElement.querySelector('.user-name').textContent).toContain('Bassant Tarek');
  });
});
