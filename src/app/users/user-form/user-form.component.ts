import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Input,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastService } from '../../core/toast/toast.service';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { EXAMINEE_ROLE, Gender, ROLE_OPTIONS, Role, UserDraft } from '../user.model';
import { generatePassword } from '../user-utils';
import { UsersService } from '../users.service';

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

const atLeastOneRole: ValidatorFn = (control: AbstractControl<Role[]>) =>
  control.value.length > 0 ? null : { required: true };

const passwordsMatch: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const password = group.get('password');
  const confirm = group.get('confirmPassword');
  if (!password || !confirm || password.disabled || !confirm.value) {
    return null;
  }
  return password.value === confirm.value ? null : { mismatch: true };
};

/** Create a user (route `users/create`) or edit one (route `users/:id/edit`). */
@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.css'],
})
export class UserFormComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly usersService = inject(UsersService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  /** Set from the `:id` route parameter when editing. */
  @Input() id?: string;

  protected readonly roleOptions = ROLE_OPTIONS;
  protected readonly Gender = Gender;
  protected readonly isEdit = signal(false);
  protected readonly submitted = signal(false);
  protected readonly showPassword = signal(false);
  protected readonly photoError = signal<string | null>(null);
  protected readonly cancelLink = computed(() => (this.isEdit() ? ['/users', this.id] : ['/users']));

  protected readonly form = this.fb.group({
    firstName: ['', [Validators.required, Validators.maxLength(50)]],
    lastName: ['', [Validators.required, Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email, this.uniqueEmail()]],
    mobileNumber: ['', Validators.pattern(/^\+?[0-9]{8,15}$/)],
    birthDate: [''],
    gender: this.fb.control<Gender | null>(null),
    photoUrl: this.fb.control<string | null>(null),
    category1: [''],
    category2: [''],
    category3: [''],
    category4: [''],
    registerDate: [''],
    subscriptionExpiryDate: [''],
    registerCode: [''],
    systemCode: [''],
    roles: this.fb.control<Role[]>([], atLeastOneRole),
    security: this.fb.group(
      {
        autoGenerate: [false],
        resetOnFirstLogin: [true],
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required],
      },
      { validators: passwordsMatch },
    ),
  });

  protected readonly security = this.form.controls.security.controls;

  ngOnInit(): void {
    if (this.id) {
      this.loadUser(this.id);
    }

    // "System will auto generate the password" switches the password fields off.
    this.security.autoGenerate.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((auto) => {
      for (const control of [this.security.password, this.security.confirmPassword]) {
        if (auto) {
          control.reset('');
          control.disable();
        } else {
          control.enable();
        }
      }
    });
  }

  private loadUser(id: string): void {
    const user = this.usersService.getById(id);
    if (!user) {
      this.toast.error('That user does not exist.');
      this.router.navigate(['/users']);
      return;
    }
    this.isEdit.set(true);
    // Passwords are not edited here, so the security section is left out of validation.
    this.form.controls.security.disable();
    this.form.patchValue({
      ...user,
      mobileNumber: user.mobileNumber ?? '',
      birthDate: user.birthDate ?? '',
      category1: user.category1 ?? '',
      category2: user.category2 ?? '',
      category3: user.category3 ?? '',
      category4: user.category4 ?? '',
      registerDate: user.registerDate ?? '',
      subscriptionExpiryDate: user.subscriptionExpiryDate ?? '',
      registerCode: user.registerCode ?? '',
      systemCode: user.systemCode ?? '',
    });
  }

  private uniqueEmail(): ValidatorFn {
    return (control: AbstractControl<string>) =>
      control.value && this.usersService.emailExists(control.value, this.id) ? { taken: true } : null;
  }

  /** True when the control's error should be shown: it is invalid and the user has left it or pressed Save. */
  protected showError(control: AbstractControl): boolean {
    return control.invalid && (control.touched || this.submitted());
  }

  // ---- Roles -------------------------------------------------------------

  protected get examineeSelected(): boolean {
    return this.form.controls.roles.value.includes(EXAMINEE_ROLE);
  }

  protected hasRole(role: Role): boolean {
    return this.form.controls.roles.value.includes(role);
  }

  protected isRoleDisabled(role: Role): boolean {
    return this.examineeSelected && role !== EXAMINEE_ROLE;
  }

  /** An examinee cannot hold another role, so ticking Examinee clears the rest. */
  protected toggleRole(role: Role, checked: boolean): void {
    const roles = this.form.controls.roles;
    if (role === EXAMINEE_ROLE && checked) {
      roles.setValue([EXAMINEE_ROLE]);
    } else if (checked) {
      roles.setValue([...roles.value, role]);
    } else {
      roles.setValue(roles.value.filter((r) => r !== role));
    }
    roles.markAsTouched();
  }

  // ---- Photo -------------------------------------------------------------

  protected onPhotoSelected(input: HTMLInputElement): void {
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      this.photoError.set('Please choose an image file.');
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      this.photoError.set('The image must be 2 MB or smaller.');
      return;
    }
    this.photoError.set(null);
    const reader = new FileReader();
    reader.onload = () => this.form.controls.photoUrl.setValue(reader.result as string);
    reader.readAsDataURL(file);
  }

  protected removePhoto(): void {
    this.form.controls.photoUrl.setValue(null);
  }

  // ---- Password ----------------------------------------------------------

  protected get hasPasswordInput(): boolean {
    return !!this.security.password.value || !!this.security.confirmPassword.value;
  }

  protected generatePassword(): void {
    const password = generatePassword();
    this.form.controls.security.patchValue({ password, confirmPassword: password });
    this.showPassword.set(true);
  }

  protected clearPasswords(): void {
    this.form.controls.security.patchValue({ password: '', confirmPassword: '' });
  }

  // ---- Save --------------------------------------------------------------

  protected save(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusFirstInvalid();
      return;
    }

    const draft = this.toDraft();
    if (this.isEdit() && this.id) {
      this.usersService.update(this.id, draft);
      this.toast.success(`${draft.firstName} ${draft.lastName} was updated.`);
      this.router.navigate(['/users', this.id]);
    } else {
      this.usersService.create(draft);
      this.toast.success(`${draft.firstName} ${draft.lastName} was created.`);
      this.router.navigate(['/users/active']);
    }
  }

  private toDraft(): UserDraft {
    const value = this.form.getRawValue();
    const text = (input: string) => input.trim() || null;
    return {
      firstName: value.firstName.trim(),
      lastName: value.lastName.trim(),
      email: value.email.trim(),
      mobileNumber: text(value.mobileNumber),
      birthDate: text(value.birthDate),
      gender: value.gender,
      photoUrl: value.photoUrl,
      roles: value.roles,
      category1: text(value.category1),
      category2: text(value.category2),
      category3: text(value.category3),
      category4: text(value.category4),
      registerDate: text(value.registerDate),
      subscriptionExpiryDate: text(value.subscriptionExpiryDate),
      registerCode: text(value.registerCode),
      systemCode: text(value.systemCode),
    };
  }

  private focusFirstInvalid(): void {
    const target = this.host.nativeElement.querySelector<HTMLElement>(
      'input.ng-invalid, .roles.invalid input:not(:disabled)',
    );
    target?.focus();
  }
}
