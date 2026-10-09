import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth-services';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.checkAuth().pipe(
    map((response: any) => 
      response.authenticated
        ? true
        : router.createUrlTree(['/login'])
    ),

    catchError(() => {
      return of(router.createUrlTree(['/login']));
    }),
  );
};