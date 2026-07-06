import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = localStorage.getItem('dealspot_token');
  const userJson = localStorage.getItem('dealspot_user');

  if (token && userJson) {
    return true;
  }

  // Redirect to login with redirect url
  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
};
