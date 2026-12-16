import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { SHARED_IMPORTS } from '../../../../shared/constants/shared-imports';
import { UsersService } from '../../users.service';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from '../../../../shared/common.service';
import { SHARED_CONSTANTS } from '../../../../shared/constants/shared-contants';
import { ConfirmDialogModel, CustomDialog } from '../../../../shared/components/custom-dialog/custom-dialog';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-users-form',
  standalone: true,
  imports: [...SHARED_IMPORTS, ReactiveFormsModule],
  templateUrl: './users-form.html',
  styleUrl: './users-form.css'
})

export class UsersForm {
  @Input() userData: any = null;
  @Input() save: boolean = true;
  @Output() closeTab = new EventEmitter<void>();
  @Output() userCreated = new EventEmitter<void>();
  @Output() userUpdated = new EventEmitter<void>();

  constructor(public dialog: MatDialog) { }

  private service = inject(UsersService);
  private cmnService = inject(CommonService);
  private toast = inject(ToastrService);
  rolesList: any[] = [];
  usersForm!: FormGroup;
  isSubmitting = false;
  hidePassword = true;

  ngOnInit(): void {
    this.initiateForm();
    this.populateRoles();
    if (this.userData && !this.save) {
      this.usersForm.controls['password'].clearValidators();
      this.usersForm.controls['password'].updateValueAndValidity();
      this.loadUserData(this.userData);
    }
  }

  // ngOnChanges(changes: any): void {
  //   if (changes.userData && changes.userData.currentValue) {
  //     this.loadUserData(changes.userData.currentValue);
  //   }
  // }

  loadUserData(data: any) {
    if (data) {
      this.usersForm.patchValue({
        name: data.name,
        username: data.username,
        email: data.email,
        role: data.role
      });
    }
  }

  initiateForm() {
    this.usersForm = new FormGroup({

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
  }

  populateRoles() {
    this.cmnService.getDropdown(SHARED_CONSTANTS.lookUpTypes.roles).subscribe({
      next: (res: any) => {
        this.rolesList = res;
      },
      error: (error) => {
        this.toast.error('Unable to fetch roles', 'Error', {
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-bottom-center',
        });
      }
    });
  }

  get f() {
    return this.usersForm.controls;
  }

  togglePassword(): void {
    this.hidePassword = !this.hidePassword;
  }

  submitForm(): void {

    if (this.usersForm.invalid) {
      this.usersForm.markAllAsTouched();
      this.toast.warning('Please correct the highlighted fields', 'Invalid Form', {
        progressBar: true,
        progressAnimation: 'decreasing',
        positionClass: 'toast-bottom-center',
      });
      return;
    }

    if (this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    const payload = {
      name: this.f['name'].value?.trim(),
      username: this.f['username'].value?.trim(),
      email: this.f['email'].value?.trim(),
      password: this.f['password'].value,
      role: this.f['role'].value,
      activeFlag: 1
    };

    if (this.save) {
      const dialogRef = this.dialog.open(CustomDialog, {
        maxWidth: '500px',
        data: new ConfirmDialogModel('Confirm Submit', 'Are you sure you want to submit?')
      });
      dialogRef.afterClosed().subscribe((res: any) => {
        if (res) {
          this.service.createUser(payload).subscribe({
            next: () => {
              this.toast.success('User created successfully', 'Success', {
                progressBar: true,
                progressAnimation: 'decreasing',
                positionClass: 'toast-bottom-center',
              });

              this.userCreated.emit();
              this.isSubmitting = false;
              this.closeTab.emit();
            },
            error: (error) => {
              this.isSubmitting = false;
              this.toast.error(error.error?.message || 'Unable to create user', 'Error', {
                progressBar: true,
                progressAnimation: 'decreasing',
                positionClass: 'toast-bottom-center',
              });
            }
          });
        }
      })
    }
    else {
      const dialogRef = this.dialog.open(CustomDialog, {
        maxWidth: '500px',
        data: new ConfirmDialogModel('Confirm Update', 'Are you sure you want to update this user?')
      });
      dialogRef.afterClosed().subscribe((res: any) => {
        if (res) {
          this.service.updateUserById(this.userData.id, payload).subscribe({
            next: () => {
              this.toast.success('User updated successfully', 'Success', {
                progressBar: true,
                progressAnimation: 'decreasing',
                positionClass: 'toast-bottom-center',
              });

              this.userUpdated.emit();
              this.isSubmitting = false;
              this.closeTab.emit();
            },
            error: (error) => {
              this.isSubmitting = false;
              this.toast.error(error.error?.message || 'Unable to update user', 'Error', {
                progressBar: true,
                progressAnimation: 'decreasing',
                positionClass: 'toast-bottom-center',
              });
            }
          });
        }
      });
    }
  }

  cancelForm(): void {
    const dialogRef = this.dialog.open(CustomDialog, {
      maxWidth: '500px',
      data: new ConfirmDialogModel('Confirm Cancel?', 'Are you sure you want to cancel?')
    });
    dialogRef.afterClosed().subscribe((res: any) => {
      if (res) {
        this.closeTab.emit();
      }
    });
  }

}