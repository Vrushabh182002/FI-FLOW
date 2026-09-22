import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  
  private http = inject(HttpClient);
  private prefix = environment.backendUrl;

  register(data: any) {
    return this.http.post(`${this.prefix}/api/auth/register`, data).pipe(
      map((response: any) => response.data),
      catchError((error) => {
        throw error;
      }),
    );
  }

  checkUser(data: any) {
    return this.http.get(`${this.prefix}/api/auth/check-user`, data).pipe(
      map((response: any) => response.data),
      catchError((error) => {
        throw error;
      }),
    );
  }

  login(data: any) {
    return this.http.post(`${this.prefix}/api/auth/login`, data).pipe(
      map((response: any) => response.data),
      catchError((error) => {
        throw error;
      }),
    );
  }
}