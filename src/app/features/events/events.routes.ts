import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/events/events.component').then(m => m.EventsComponent), data: { seo: 'events' } },
];
