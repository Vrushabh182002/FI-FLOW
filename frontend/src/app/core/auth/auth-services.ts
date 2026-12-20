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
  private authVersion = 0;

  checkUser(data: any) {
    return this.http.get(`${this.prefix}/api/auth/check-user/${data}`).pipe(
      map((response: any) => response.exists),
      catchError((error) => {
        throw error;
      }),
    );
  }

  // checkAuth(force = false): Observable<AuthStatus> {
    
  //   if (force) {
  //     this.clearAuthCache();
  //   }

  //   if (!this.authStatus$) {

  //     const requestVersion = this.authVersion;
      
  //     this.authStatus$ = this.http
  //       .get<AuthStatus>(`${this.prefix}/api/auth/me`)
  //       .pipe(
  //         catchError((error) => {
  //           this.clearAuthCache();
  //           return throwError(() => error);
  //         }),
  //         shareReplay({
  //           bufferSize: 1,
  //           refCount: false,
  //         }),
  //       );
  //   }

  //   return this.authStatus$;
  // }

    checkAuth(force = false): Observable<AuthStatus> {
    if (force) {
      this.clearAuthCache();
    }

    if (!this.authStatus$) {
      const requestVersion = this.authVersion;

      this.authStatus$ = this.http
        .get<AuthStatus>(`${this.prefix}/api/auth/me`)
        .pipe(
          tap((status) => {
            // If logout/login/refresh happened while /me was in flight, drop this cache
            if (requestVersion !== this.authVersion) {
              this.authStatus$ = null;
              return;
            }
            // Don't permanently cache an unauthenticated response
            if (!status?.authenticated) {
              this.authStatus$ = null;
            }
          }),
          catchError((error) => {
            if (requestVersion === this.authVersion) {
              this.clearAuthCache();
            }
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
    this.authVersion++;
    this.authStatus$ = null;
  }

  refreshAuth(): Observable<AuthStatus> {
    // this.clearAuthCache();
    return this.checkAuth(true);
  }

  login(data: any) {
    
    this.clearAuthCache();
    return this.http.post(`${this.prefix}/api/auth/login`, data).pipe(
      map((response: any) => response.data),
      tap(() => this.clearAuthCache()),
      catchError((error) => {
        this.clearAuthCache();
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
        this.clearAuthCache();
        throw error;
      }),
    );
  }
}