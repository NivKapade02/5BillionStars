import { Routes } from '@angular/router';
import { adminAuthGuard } from '../../core/guards/admin-auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/admin-login/admin-login.component').then(m => m.AdminLoginComponent), data: { seo: 'private' } },
  { path: 'media', loadComponent: () => import('./pages/admin-media/admin-media.component').then(m => m.AdminMediaComponent), canActivate: [adminAuthGuard], canDeactivate: [(component: { canLeave(): boolean }) => component.canLeave()], data: { seo: 'private' } },
  { path: 'content', loadComponent: () => import('./pages/admin-content/admin-content.component').then(m => m.AdminContentComponent), canActivate: [adminAuthGuard], canDeactivate: [(component: { canLeave(): boolean }) => component.canLeave()], data: { seo: 'private' } },
  { path: '', pathMatch: 'full', loadComponent: () => import('./pages/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent), canActivate: [adminAuthGuard], data: { seo: 'private' } },
];
