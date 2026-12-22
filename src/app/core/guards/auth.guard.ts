import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authenticated = sessionStorage.getItem('employee-management-auth') === 'true';
  return authenticated ? true : router.createUrlTree(['/login']);
};
