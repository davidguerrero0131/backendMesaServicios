// Guard para verificar si el usuario es soporte o administrador
import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const soporteGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated() && authService.esSoporte()) {
    return true;
  }

  // Redirigir al dashboard si no es soporte
  router.navigate(['/dashboard']);
  return false;
};
