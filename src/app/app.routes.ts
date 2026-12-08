import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: 'events', loadChildren: () => import('./features/events/events.routes').then(m => m.routes) },
  { path: '', pathMatch: 'full', loadChildren: () => import('./features/home/home.routes').then(m => m.routes) },
  { path: 'book', loadChildren: () => import('./features/booking/booking.routes').then(m => m.routes) },
  { path: 'booking/:id', redirectTo: 'book' },
  { path: 'admin', loadChildren: () => import('./features/admin/admin.routes').then(m => m.routes) },
  { path: 'policies', loadChildren: () => import('./features/policies/policies.routes').then(m => m.routes) },
  { path: 'index.html', redirectTo: '' },
  { path: 'reservation.html', redirectTo: 'book' },
  { path: '**', redirectTo: '' }
];
