import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { UsersService } from '../../users.service';
import { ToastrService } from 'ngx-toastr';
import { SHARED_IMPORTS } from '../../../../shared/constants/shared-imports';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-user-details-dialog',
  standalone: true,
  imports: [...SHARED_IMPORTS],
  templateUrl: './user-details-dialog.html',
  styleUrl: './user-details-dialog.css'
})
export class UserDetailsDialog implements OnInit {

  private service = inject(UsersService);
  private toast = inject(ToastrService);

  user: any = null;
  isLoading = signal(true);
  hasError = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { id: number | string },
    private dialogRef: MatDialogRef<UserDetailsDialog>
  ) { }

  ngOnInit(): void {
    this.loadUserDetails();
  }

  loadUserDetails(): void {
    this.isLoading.set(true);
    this.hasError = false;
    this.user = null;
    this.service.getUserById(this.data.id).pipe(
      finalize(() => {
        this.isLoading.set(false);
      })
    ).subscribe({
      next: (res: any) => {
        this.user = res;
      },
      error: (error: any) => {
        this.hasError = true;
        this.toast.error('Unable to fetch user details', 'Error', {
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-bottom-center'
        });
      }
    });
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}