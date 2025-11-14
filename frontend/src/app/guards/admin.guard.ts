// Guard para verificar si el usuario es administrador
import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated() && authService.esAdministrador()) {
    return true;
  }

  // Redirigir al dashboard si no es administrador
  router.navigate(['/dashboard']);
  return false;
};
