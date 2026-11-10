import {
  Component,
  EventEmitter,
  Output,
  inject
} from '@angular/core';

import {
  FormControl,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';

import { SHARED_IMPORTS } from
  '../../../../shared/constants/shared-imports';

import { UsersService } from '../../users.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-users-form',
  standalone: true,

  imports: [
    ...SHARED_IMPORTS,
    ReactiveFormsModule
  ],

  templateUrl: './users-form.html',
  styleUrl: './users-form.css'
})

export class UsersForm {

  @Output() closeTab = new EventEmitter<void>();

  @Output() userCreated = new EventEmitter<void>();

  private service = inject(UsersService);
  private toast = inject(ToastrService);

  isSubmitting = false;
  hidePassword = true;

  usersForm = new FormGroup({

    name: new FormControl('', [
      Validators.required,
      Validators.maxLength(100)
    ]),

    username: new FormControl('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(30),
      Validators.pattern(/^[a-zA-Z0-9._-]+$/)
    ]),

    email: new FormControl('', [
      Validators.required,
      Validators.email
    ]),

    password: new FormControl('', [
      Validators.required,
      Validators.minLength(8)
    ]),

    role: new FormControl('', [
      Validators.required
    ])

  });

  get f() {
    return this.usersForm.controls;
  }

  togglePassword(): void {
    this.hidePassword = !this.hidePassword;
  }

  submitForm(): void {

    if (this.usersForm.invalid) {

      this.usersForm.markAllAsTouched();

      this.toast.warning(
        'Please correct the highlighted fields',
        'Invalid Form'
      );

      return;
    }

    if (this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;

    const payload = {
      name: this.f.name.value?.trim(),
      username: this.f.username.value?.trim(),
      email: this.f.email.value?.trim(),
      password: this.f.password.value,
      role: this.f.role.value,
      activeFlag: 1
    };

    this.service.createUser(payload).subscribe({

      next: () => {

        this.toast.success(
          'User created successfully',
          'Success'
        );

        this.userCreated.emit();

        this.isSubmitting = false;

        this.closeTab.emit();

      },

      error: (error) => {

        console.error('User creation failed:', error);

        this.isSubmitting = false;

        this.toast.error(
          error.error?.message || 'Unable to create user',
          'Error'
        );

      }

    });

  }

  cancelForm(): void {

    this.closeTab.emit();

  }

}