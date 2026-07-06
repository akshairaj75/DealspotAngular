import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    catchError((error) => {
      // Handle unauthorized or forbidden errors
      if ([401, 403].includes(error.status)) {
        // Auto logout or redirect if unauthorized
        localStorage.removeItem('dealspot_token');
        localStorage.removeItem('dealspot_user');
        
        // If not already on login, redirect
        if (!router.url.includes('/login')) {
          router.navigate(['/login']);
        }
      }

      // Collect standard error messages
      const errMsg = error.error?.message || error.statusText || 'An unexpected error occurred';
      return throwError(() => new Error(errMsg));
    })
  );
};
