import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LayoutService } from '../layout.service';
import { SidebarComponent } from './sidebar.component';

describe('SidebarComponent', () => {
  let fixture: ComponentFixture<SidebarComponent>;
  let component: SidebarComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('starts collapsed', () => {
    expect(component.isOpen()).toBeFalse();
    expect(fixture.nativeElement.querySelector('.sidebar.open')).toBeNull();
  });

  it('opens while hovered', () => {
    fixture.nativeElement.dispatchEvent(new MouseEvent('mouseenter'));
    expect(component.isOpen()).toBeTrue();

    fixture.nativeElement.dispatchEvent(new MouseEvent('mouseleave'));
    expect(component.isOpen()).toBeFalse();
  });

  it('stays open when pinned from the header', () => {
    TestBed.inject(LayoutService).toggleSidebar();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.sidebar.open')).not.toBeNull();
  });

  it('links the Users item to the users page', () => {
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a[href="/users"]');
    expect(link.textContent).toContain('Users');
  });
});
