import { Component, inject, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../../shared/constants/shared-imports';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../auth-services';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Component({
  standalone: true,
  imports: [...SHARED_IMPORTS],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login implements OnInit {
  
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastrService);

  // constructor(
  //   private toast: ToastrS
  // )
  
  loginForm!: FormGroup;

  showPassword = false;
  isCheckingUser = false;
  isLoggingIn = false;

  ngOnInit() {
    this.initiateFormGroup();
  }

  initiateFormGroup(): void {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  onNext(): void {
    const usernameControl = this.loginForm.get('username')?.value;

    if (!usernameControl || usernameControl.trim() === '') {
      this.loginForm.get('username')?.markAsTouched();
      this.toast.warning('Username is required', '',{
            progressBar:true,
            progressAnimation: 'decreasing',
            positionClass: 'toast-bottom-center'
          });
      return;
    }

    this.isCheckingUser = true;

    // Prevent username from being changed
    this.authService.checkUser(usernameControl).subscribe({
      next: (response) => {
        this.isCheckingUser = false;

        if (response) {
          // Move to password step
          this.showPassword = true;
          this.loginForm.get('username')?.disable();
          // // Prevent username from being changed
          // this.loginForm.get('username')?.disable();
          // Optional: focus password field
        } else {
          // User doesn't exist
          
          this.toast.warning('Your username does not exists', 'Check your username',{
            progressBar:true,
            progressAnimation: 'decreasing',
            positionClass: 'toast-bottom-center'
          });

          this.loginForm.controls['username'].setValue(null);
          this.isCheckingUser = false;
          // usernameControl?.setErrors({
          //   userNotFound: true,
          // });
        }
      },

      error: (error) => {
        this.isCheckingUser = false;

        console.error('Error checking user:', error);

        this.toast.error(
          'Something went wrong while checking your username.',
          'Error',
          {
            progressBar: true,
            positionClass: 'toast-bottom-center'
          }
        );
      },
    });
  }

  onBack(): void {
    // Go back to username step
    this.showPassword = false;
    this.isCheckingUser = false;

    // Enable username again
    this.loginForm.get('username')?.enable();

    // Clear password
    this.loginForm.get('password')?.reset();

    // Optional: clear username validation errors
    this.loginForm.get('username')?.setErrors(null);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const data = this.loginForm.getRawValue();
    const payload = {
      username: data.username,
      password: data.password,
    };

    this.isLoggingIn = true;

    this.authService.login(payload).subscribe({
      next: (response) => {
        this.isLoggingIn = false;

        console.log('Login successful:', response);
        // Navigate to dashboard etc.
        // this.router.navigateByUrl('/');
      },
      error: (error) => {
        this.isLoggingIn = false;
      },
    });
  }
}
