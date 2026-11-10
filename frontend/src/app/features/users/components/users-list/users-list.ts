import { Component, inject, ChangeDetectorRef, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../../../shared/constants/shared-imports';
import { CustomGrid } from '../../../../shared/components/custom-grid/custom-grid';
import { UsersService } from '../../users.service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../../core/auth/auth-services';
import { UsersForm } from '../users-form/users-form';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [...SHARED_IMPORTS, UsersForm, CustomGrid],
  templateUrl: './users-list.html',
  styleUrl: './users-list.css'
})

export class UsersList implements OnInit {

  private service = inject(UsersService);
  private cdr = inject(ChangeDetectorRef);
  private toast = inject(ToastrService);
  private authService = inject(AuthService);

  selectedIndex = 0;

  rows: any[] = [];
  cols: any[] = [];

  addUser = false;

  ngOnInit(): void {
    this.setcols();
    this.loadUsers();
  }

  loadUsers(): void {
    this.service.getAllUsers().subscribe({
      next: (res: any) => {
        this.rows = res.map((row: any, index: number) => ({
          sno: index + 1,
          ...row
        }));

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error(error);
        this.toast.error('Unable to load users', 'Error');
      }
    });
  }

  openUserForm(): void {
    this.authService.checkAuth().subscribe({
      next: (res: any) => {
        const role = res.role?.[0]?.authority;
        if (role === 'ADMIN') {
          this.addUser = true;
          this.selectedIndex = 1;
          this.cdr.markForCheck();
        } 
        else {
          this.toast.error(
            'You do not have permission to add users',
            'Unauthorized'
          );
        }
      },
      error: () => {
        this.toast.error(
          'Unable to verify your permissions',
          'Authorization Error'
        );
      }
    });
  }

  accessForm(): void {
    this.addUser = false;
    this.selectedIndex = 0;
  }

  setcols(): void {
    this.cols = [
      {
        field: 'sno',
        header: 'S.No',
        width: '60px',
        sortable: false,
        filter: false
      },
      {
        field: 'name',
        header: 'Name',
        width: '180px',
        sortable: true,
        filterable: true,
        filterType: 'text'
      },
      {
        field: 'email',
        header: 'Email',
        width: '220px',
        sortable: true,
        filterable: true,
        filterType: 'text'
      },
      {
        field: 'username',
        header: 'Username',
        width: '150px',
        sortable: true,
        filterable: true,
        filterType: 'text'
      },
      {
        field: 'role',
        header: 'Role',
        width: '150px',
        sortable: true,
        filterable: true,
        filterType: 'select',
        filterOptions: ['ADMIN', 'USER']
      }
    ];
  }
}