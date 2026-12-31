import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./module/collection/collection').then((m) => m.Collection),
  },
  {
    path: 'products/:slug',
    loadComponent: () => import('./module/product/product').then((m) => m.ProductPage),
  },
  {
    path: 'admin/products/new',
    title: 'New product | COTE',
    loadComponent: () =>
      import('./module/create-product/create-product').then((m) => m.CreateProduct),
  },
  { path: '**', redirectTo: '' },
];
