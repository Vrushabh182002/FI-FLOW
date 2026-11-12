import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, shareReplay, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Observable, throwError } from 'rxjs';

interface UserRole {
  authority: string;
}

interface AuthStatus {
  authenticated: boolean;
  username?: string;
  role: UserRole[];
}

@Injectable({
  providedIn: 'root',
})

export class AuthService {
  private http = inject(HttpClient);
  private prefix = environment.backendUrl;
  private authStatus$: Observable<AuthStatus> | null = null;

  // register(data: any) {
  //   return this.http.post(`${this.prefix}/api/auth/register`, data).pipe(
  //     map((response: any) => response.data),
  //     catchError((error) => {
  //       throw error;
  //     }),
  //   );
  // }

  checkUser(data: any) {
    return this.http.get(`${this.prefix}/api/auth/check-user/${data}`).pipe(
      map((response: any) => response.exists),
      catchError((error) => {
        throw error;
      }),
    );
  }

  // checkAuth() {
  //   return this.http.get<AuthStatus>(`${this.prefix}/api/auth/me`);
  // }

  checkAuth(): Observable<AuthStatus> {
    if (!this.authStatus$) {
      this.authStatus$ = this.http
        .get<AuthStatus>(`${this.prefix}/api/auth/me`)
        .pipe(
          catchError((error) => {
            this.clearAuthCache();
            return throwError(() => error);
          }),
          shareReplay({
            bufferSize: 1,
            refCount: false,
          }),
        );
    }

    return this.authStatus$;
  }

  clearAuthCache() {
    this.authStatus$ = null;
  }

  refreshAuth(): Observable<AuthStatus> {
    this.clearAuthCache();
    return this.checkAuth();
  }

  login(data: any) {
    return this.http.post(`${this.prefix}/api/auth/login`, data).pipe(
      map((response: any) => response.data),
      tap(() => this.clearAuthCache()),
      catchError((error) => {
        throw error;
      }),
    );
  }

  logout() {

    this.clearAuthCache();
    return this.http.post(`${this.prefix}/api/auth/logout`, {}).pipe(
      map((response: any) => response.data),
      tap(() => this.clearAuthCache()),
      catchError((error) => {
        throw error;
      }),
    );
  }
}