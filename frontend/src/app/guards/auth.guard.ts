import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Protège les pages : il faut être connecté et avoir un des rôles indiqués dans data.roles
export const authGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  const roles: string[] = route.data['roles'] ?? [];
  if (roles.length && !roles.includes(auth.role)) {
    return router.createUrlTree([auth.pageAccueil()]);
  }
  return true;
};
