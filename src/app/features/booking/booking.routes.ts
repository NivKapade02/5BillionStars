import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/booking/booking.component').then(m => m.BookingComponent), data: { seo: 'book' } },
];
