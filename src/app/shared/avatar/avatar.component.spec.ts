import { TestBed } from '@angular/core/testing';
import { AvatarComponent, avatarColor, getInitials } from './avatar.component';

describe('AvatarComponent', () => {
  it('makes initials from the first and last word', () => {
    expect(getInitials('Mona Adel')).toBe('MA');
    expect(getInitials('  nour el din samir ')).toBe('NS');
    expect(getInitials('Cher')).toBe('C');
    expect(getInitials('')).toBe('');
  });

  it('always gives the same color for the same seed', () => {
    expect(avatarColor('u-001')).toBe(avatarColor('u-001'));
  });

  it('shows the photo when there is one, otherwise the initials', () => {
    const fixture = TestBed.createComponent(AvatarComponent);
    fixture.componentRef.setInput('name', 'Mona Adel');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent.trim()).toBe('MA');

    fixture.componentRef.setInput('photoUrl', 'data:image/png;base64,AAAA');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('img')?.getAttribute('alt')).toBe('Mona Adel');
  });
});
