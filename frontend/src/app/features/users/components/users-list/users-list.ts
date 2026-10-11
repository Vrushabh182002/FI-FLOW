import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { SHARED_IMPORTS } from '../../../../shared/constants/shared-imports';
import { CustomGrid } from '../../../../shared/components/custom-grid/custom-grid';
import { UsersService } from '../../users.service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../../core/auth/auth-services';
import { UsersForm } from '../users-form/users-form';

@Component({
  imports: [...SHARED_IMPORTS, UsersForm, CustomGrid],
  standalone: true,
  selector: 'app-users-list',
  styleUrl: './users-list.css',
  templateUrl: './users-list.html',
})
export class UsersList {
  private service = inject(UsersService);
  private cdr = inject(ChangeDetectorRef);
  private toast = inject(ToastrService);
  private authService = inject(AuthService);

  public selectedIndex: number = 0;
  rows: any[] = [];
  cols: any[] = [];
  addUser: boolean = false;

  ngOnInit() {
    this.setcols();
    this.loadUsers();
  }

  loadUsers() {
    this.service.getAllUsers().subscribe({
      next: (res: any) => {
        this.rows = res.map((row: any, index: number) => ({
          sno: index + 1,
          ...row,
        }));

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error fetching users:', error);
        this.toast.error('Unable to load users', 'Error');
      },
    });
  }

  openUserForm() {
    this.authService.checkAuth().subscribe({
      next: (res: any) => {
        const role = res.role?.[0]?.authority;

        if (role === 'ADMIN') {
          this.addUser = true;
          this.selectedIndex = 1;
        } else {
          this.toast.error(
            'Unauthorized',
            "You don't have the authority to add new users",
            {
              progressBar: true,
              progressAnimation: 'decreasing',
              positionClass: 'toast-bottom-center',
            }
          );
        }
      },
      error: () => {
        this.toast.error(
          'Authorization Error',
          'Unable to verify your permissions',
          {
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
    this.selectedIndex = 0;
  }

  setcols() {
    this.cols = [
      {
        field: 'sno',
        header: 'S.No',
        width: '15px',
        sortable: false,
        filter: false,
      },
      {
        field: 'name',
        header: 'Name',
        width: '150px',
        sortable: true,
        filterable: true,
        filterType: 'text',
      },
      {
        field: 'email',
        header: 'Email',
        width: '150px',
        sortable: true,
        filterable: true,
        filterType: 'text',
      },
      {
        field: 'username',
        header: 'Username',
        width: '150px',
        sortable: true,
        filterable: true,
        filterType: 'text',
      },
      {
        field: 'role',
        header: 'Role',
        width: '170px',
        sortable: true,
        filterable: true,
        filterType: 'select',
        filterOptions: ['SUPER ADMIN', 'ADMIN', 'USER'],
      },
    ];
  }
}