import { Component, inject, ChangeDetectorRef, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../../../shared/constants/shared-imports';
import { CustomGrid } from '../../../../shared/components/custom-grid/custom-grid';
import { UsersService } from '../../users.service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../../core/auth/auth-services';
import { UsersForm } from '../users-form/users-form';
import { MatDialog } from '@angular/material/dialog';
import { CustomDialog, ConfirmDialogModel } from '../../../../shared/components/custom-dialog/custom-dialog';
import { UserDetailsDialog } from '../user-details-dialog/user-details-dialog';
import { CommonService } from '../../../../shared/common.service';
import { forkJoin } from 'rxjs';
import { SHARED_CONSTANTS } from '../../../../shared/constants/shared-contants';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [...SHARED_IMPORTS, UsersForm, CustomGrid],
  templateUrl: './users-list.html',
  styleUrl: './users-list.css'
})

export class UsersList implements OnInit {

  constructor(public dialog: MatDialog) { }

  private service = inject(UsersService);
  private cdr = inject(ChangeDetectorRef);
  private toast = inject(ToastrService);
  private authService = inject(AuthService);
  private cmnService = inject(CommonService);

  selectedIndex = 0;
  selectedUser: any = null;

  rows: any[] = [];
  cols: any[] = [];

  addUser = false;
  updateUser = false;

  ngOnInit(): void {
    // this.setcols();
    this.loadUsers();
  }

  loadUsers(): void {
    forkJoin({
      cols: this.cmnService.getColumnsByTableId(SHARED_CONSTANTS.tableId.listUsers),
      rows: this.service.getAllUsers()
    }).subscribe({
      next: (res) => {
        this.cols = res.cols.lstOfColumns;
        this.rows = res.rows.map((row: any, index: number) => ({
          sno: index + 1,
          ...row
        }));
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error(error);
        this.toast.error('Unable to load users', 'Error', {
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-bottom-center',
        });
      }
    });
  }

  openUserForm(): void {
    this.authService.checkAuth().subscribe({
      next: (res: any) => {
        const role = res.role?.[0]?.authority;
        if (role === 'SUPERADMIN') {
          this.addUser = true;
          this.selectedIndex = 1;
          this.cdr.markForCheck();
        }
        else {
          this.toast.error(
            'You do not have permission to add users',
            'Unauthorized', {
            progressBar: true,
            progressAnimation: 'decreasing',
            positionClass: 'toast-bottom-center',
          }
          );
        }
      },
      error: () => {
        this.toast.error(
          'Unable to verify your permissions',
          'Authorization Error', {
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-bottom-center',
        }
        );
      }
    });
  }

  accessForm(): void {
    this.addUser = false;
    this.updateUser = false;
    this.selectedIndex = 0;
  }

  viewUser(row: any): void {

    this.dialog.open(UserDetailsDialog, {
      width: '650px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      disableClose: true,
      autoFocus: true,
      data: {
        id: row.id
      }
    });

  }

  editUser(row: any) {
    this.authService.checkAuth().subscribe({
      next: (res: any) => {
        const role = res.role?.[0]?.authority;
        if (role === 'SUPERADMIN') {
          this.cdr.markForCheck();
          this.updateUser = true;
          this.selectedIndex = 1;
          this.selectedUser = row;
        }
        else {
          this.toast.error(
            'You do not have permission to edit users',
            'Unauthorized', {
            progressBar: true,
            progressAnimation: 'decreasing',
            positionClass: 'toast-bottom-center',
          }
          );
        }
      },
      error: () => {
        this.toast.error(
          'Unable to verify your permissions',
          'Authorization Error', {
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-bottom-center',
        }
        );
      }
    });
  }

  deleteUser(row: any) {
    this.authService.checkAuth().subscribe({
      next: (res: any) => {
        const role = res.role?.[0]?.authority;
        if (role === 'SUPERADMIN') {
          const dialogRef = this.dialog.open(CustomDialog, {
            maxWidth: '500px',
            data: new ConfirmDialogModel('Confirm Delete', 'Are you sure you want to delete this user?')
          });

          dialogRef.afterClosed().subscribe((res: any) => {
            if (res) {
              this.service.deleteUserById(row.id).subscribe({
                next: () => {
                  this.toast.success('User deleted successfully', '', {
                    progressBar: true,
                    progressAnimation: 'decreasing',
                    positionClass: 'toast-bottom-center',
                  });
                  this.loadUsers();
                },
                error: (error) => {
                  this.toast.error('Unable to delete user', 'Error', {
                    progressBar: true,
                    progressAnimation: 'decreasing',
                    positionClass: 'toast-bottom-center',
                  });
                }
              });
            }
          });
        }
        else {
          this.toast.error(
            'You do not have permission to delete users',
            'Unauthorized', {
            progressBar: true,
            progressAnimation: 'decreasing',
            positionClass: 'toast-bottom-center',
          }
          );
        }
      },
      error: () => {
        this.toast.error(
          'Unable to verify your permissions',
          'Authorization Error', {
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-bottom-center',
        }
        );
      }
    });

  }

  // setcols(): void {
  //   this.cols = [
  //     {
  //       field: 'sno',
  //       header: 'S.No',
  //       width: '60px',
  //       sortable: false,
  //       filter: false
  //     },
  //     {
  //       field: 'name',
  //       header: 'Name',
  //       width: '180px',
  //       sortable: true,
  //       filterable: true,
  //       filterType: 'text'
  //     },
  //     {
  //       field: 'email',
  //       header: 'Email',
  //       width: '220px',
  //       sortable: true,
  //       filterable: true,
  //       filterType: 'text'
  //     },
  //     {
  //       field: 'username',
  //       header: 'Username',
  //       width: '150px',
  //       sortable: true,
  //       filterable: true,
  //       filterType: 'text'
  //     },
  //     {
  //       field: 'role',
  //       header: 'Role',
  //       width: '150px',
  //       sortable: true,
  //       filterable: true,
  //       filterType: 'select',
  //       filterOptions: ['SUPERADMIN', 'ADMIN', 'USER']
  //     }
  //   ];
  // }
}