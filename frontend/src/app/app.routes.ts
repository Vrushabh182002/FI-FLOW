import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'custom-grid',
    loadComponent: () =>
      import('./shared/components/custom-grid/custom-grid').then((m) => m.CustomGrid),
  },
];