import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ROLE_OPTIONS } from '../user.model';
import { EMPTY_FILTERS, UserFilters, hasActiveFilters } from '../user-utils';

/** The filter bar above the users table. The parent owns the filter values; this component only shows and edits them. */
@Component({
  selector: 'app-user-filters',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-filters.component.html',
  styleUrls: ['./user-filters.component.css'],
})
export class UserFiltersComponent {
  @Input({ required: true }) filters: UserFilters = EMPTY_FILTERS;
  @Input() shownCount = 0;
  @Input() totalCount = 0;
  @Output() filtersChange = new EventEmitter<UserFilters>();

  protected readonly roleOptions = ROLE_OPTIONS;

  get canClear(): boolean {
    return hasActiveFilters(this.filters);
  }

  update<K extends keyof UserFilters>(key: K, value: UserFilters[K]): void {
    this.filtersChange.emit({ ...this.filters, [key]: value });
  }

  clear(): void {
    this.filtersChange.emit(EMPTY_FILTERS);
  }
}
