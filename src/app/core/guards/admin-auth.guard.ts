import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AdminAuthService } from '../auth/admin-auth.service';

export const adminAuthGuard: CanActivateFn = async () => {
  const auth = inject(AdminAuthService);
  const router = inject(Router);
  try { if (await auth.restoreSession()) return true; } catch { /* Show the login page on connection failure. */ }
  return router.parseUrl('/admin/login');
};
