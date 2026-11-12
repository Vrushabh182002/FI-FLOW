import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})

export class UsersService {
  private http = inject(HttpClient);
  private prefix = environment.backendUrl;

  getAllUsers() {
    return this.http.get(`${this.prefix}/users/all-users`).pipe(
      map((res: any) => res?.data),
      catchError((error) => {
        throw error;
      }),
    );
  }

  getUserById(id: string | number) {
    return this.http.get(`${this.prefix}/users/${id}`).pipe(
      map((res: any) => res?.data),
      catchError((error) => {
        throw error;
      }),
    );
  }

  createUser(data: any) {
    return this.http.post(`${this.prefix}/api/auth/register`, data).pipe(
      map((res: any) => res?.data),
      catchError((error) => {
        throw error;
      }),
    );
  }

  updateUserById(id: string | number, data: any) {
    return this.http.post(`${this.prefix}/users/${id}`, data).pipe(
      map((res: any) => res?.data),
      catchError((error) => {
        throw error;
      }),
    );
  }

  deleteUserById(id: string | number) {
    return this.http.post(`${this.prefix}/users/${id}/deactivate`, {}).pipe(
      map((res: any) => res?.data),
      catchError((error) => {
        throw error;
      }),
    );
  }
}