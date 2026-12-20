import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY_FILTERS, UserFilters } from '../user-utils';
import { UserFiltersComponent } from './user-filters.component';

describe('UserFiltersComponent', () => {
  let fixture: ComponentFixture<UserFiltersComponent>;
  let component: UserFiltersComponent;
  let emitted: UserFilters[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [UserFiltersComponent] }).compileComponents();

    fixture = TestBed.createComponent(UserFiltersComponent);
    component = fixture.componentInstance;
    emitted = [];
    component.filtersChange.subscribe((filters) => emitted.push(filters));
    fixture.componentRef.setInput('filters', EMPTY_FILTERS);
    fixture.componentRef.setInput('shownCount', 3);
    fixture.componentRef.setInput('totalCount', 10);
    fixture.detectChanges();
  });

  it('shows how many users match', () => {
    expect(fixture.nativeElement.querySelector('.showing').textContent).toContain('Showing 3 of 10');
  });

  it('lists every role, including item creator', () => {
    const options = Array.from(fixture.nativeElement.querySelectorAll('#role-filter option')) as HTMLOptionElement[];
    expect(options.map((o) => o.textContent?.trim())).toContain('Item creator');
    expect(options.length).toBe(9); // "All Roles" + 8 roles
  });

  it('emits new filters when the user picks a value', async () => {
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('#gender-filter');
    await fixture.whenStable();
    select.value = select.options[2].value; // Female
    select.dispatchEvent(new Event('change'));

    expect(emitted.at(-1)).toEqual({ ...EMPTY_FILTERS, gender: 'female' });
  });

  it('disables Clear until a filter is set, then resets everything', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.clear-button');
    expect(button.disabled).toBeTrue();

    fixture.componentRef.setInput('filters', { ...EMPTY_FILTERS, search: 'mona' });
    fixture.detectChanges();
    expect(button.disabled).toBeFalse();

    button.click();
    expect(emitted.at(-1)).toEqual(EMPTY_FILTERS);
  });
});
