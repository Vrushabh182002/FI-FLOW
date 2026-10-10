import { Component, EventEmitter, inject, Output } from '@angular/core';
import { SHARED_IMPORTS } from '../../../../shared/constants/shared-imports';
import { UsersComponent } from '../../users';
import { CustomGrid } from '../../../../shared/components/custom-grid/custom-grid';
import { forkJoin } from 'rxjs';
import { UsersService } from '../../users.service';

@Component({
  imports: [...SHARED_IMPORTS, UsersComponent, CustomGrid],
  standalone: true,
  selector: 'app-users-list',
  styleUrl: './users-list.css',
  templateUrl: './users-list.html',
})
export class UsersList {
  @Output() closeTab = new EventEmitter<boolean>();
  private service = inject(UsersService);

  selectedIndex: number = 0;
  rows: any[] = [];
  cols: any[] = [];
  addUser: boolean = false;

  ngOnInit() {
    this.setcols();

    forkJoin({
      rows: this.service.getAllUsers(),
    }).subscribe({
      next: (res: any) => {
        this.rows = res.rows.map((row: any, index: number) => ({
          sno: index + 1,
          ...row,
        }));
      },
    });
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

  // setRows() {
  //   this.rows = [
  //     {
  //       name: 'John Doe',
  //       email: 'john.doe@example.com',
  //       username: 'johndoe',
  //       role: 'SUPER ADMIN',
  //     },
  //     {
  //       name: 'Jane Smith',
  //       email: 'jane.smith@example.com',
  //       username: 'janesmith',
  //       role: 'ADMIN',
  //     },
  //     {
  //       name: 'Rahul Patel',
  //       email: 'rahul.patel@example.com',
  //       username: 'rahulpatel',
  //       role: 'USER',
  //     },
  //     {
  //       name: 'Priya Sharma',
  //       email: 'priya.sharma@example.com',
  //       username: 'priyasharma',
  //       role: 'ADMIN',
  //     },
  //     {
  //       name: 'Amit Kumar',
  //       email: 'amit.kumar@example.com',
  //       username: 'amitkumar',
  //       role: 'USER',
  //     },
  //   ].map((row, index) => ({
  //     sno: index + 1,
  //     ...row,
  //   }));
  // }
}
