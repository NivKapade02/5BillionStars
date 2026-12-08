import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/policies-page/policies-page.component').then(m => m.PoliciesPageComponent), data: { seo: 'policies' } },
];
