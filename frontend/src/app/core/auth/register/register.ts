import { Component, inject, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../../shared/constants/shared-imports';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth-services';

@Component({
  imports: [...SHARED_IMPORTS],
  standalone: true,
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  registerForm!: FormGroup;

  showPassword = false;
  isRegistering = false;

  roles = [
    { value: 'admin', label: 'Admin' },
    { value: 'user', label: 'User' },
  ];

  ngOnInit(): void {
    this.initiateFormGroup();
  }

  initiateFormGroup(): void {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      username: ['', Validators.required],
      role: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const data = this.registerForm.getRawValue();

    const payload = {
      name: data.name,
      username: data.username,
      email: data.email,
      password: data.password,
      role: data.role,
    };

    this.isRegistering = true;

    // Replace this with your actual AuthService register method
    this.authService.register(payload).subscribe({
      next: (res: any) => {
        this.isRegistering = false;

        console.log('Registration successful:', res);

        // Navigate after successful registration
        this.router.navigateByUrl('/login');
      },
      error: (error: any) => {
        this.isRegistering = false;
      },
    });
  }
}
