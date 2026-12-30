import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./module/collection/collection').then((m) => m.Collection),
  },
  { path: '**', redirectTo: '' },
];
