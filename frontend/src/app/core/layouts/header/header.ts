import { Component, EventEmitter, inject, Output } from '@angular/core';
import { SHARED_IMPORTS } from '../../../shared/constants/shared-imports';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogModel, CustomDialog } from '../../../shared/components/custom-dialog/custom-dialog';
import { AuthService } from '../../auth/auth-services';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [...SHARED_IMPORTS],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {

  @Output() menuClicked = new EventEmitter<void>();
  private service = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastrService);
  constructor(public dialog: MatDialog) { }

  toggleSidebar(): void {
    this.menuClicked.emit();
  }
  currentUser: string = '';

  ngOnInit(): void {
    this.service.checkAuth().subscribe({
      next: (res: any) => {
        this.currentUser = res?.username || 'Guest';
      },
      error: (error) => {
        console.error(error);
        this.toast.error('Unable to fetch user info', 'Error', {
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-bottom-center',
        });
      }
    });
  }

  onLogout() {
    const dialogRef = this.dialog.open(CustomDialog, {
      maxWidth: '500px',
      data: new ConfirmDialogModel('Confirm Logout', 'Are you sure you want to logout?')
    });
    dialogRef.afterClosed().subscribe((res: any) => {
      if (res) {
        this.service.logout().subscribe((res: any) => {
          this.toast.success('Logged out successfully', '', {
            progressBar: true,
            progressAnimation: 'decreasing',
            positionClass: 'toast-bottom-center',
          });
          this.router.navigate(['/login'], { replaceUrl: true });
        });
      }
    })
  }
}