import { Routes } from '@angular/router';
import { MainLayout } from './core/layouts/main-layout/main-layout';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./core/auth/login/login').then((m) => m.Login),
  },

  {
    path: '',
    canActivate: [authGuard],
    component: MainLayout,

    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },

      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard').then((m) => m.DashboardComponent),
      },

      {
        path: 'users',
        loadComponent: () =>
          import('./features/users/users').then((m) => m.UsersComponent),
        children: [
          {
            path: '',
            redirectTo: 'users-list',
            pathMatch: 'full',
          },
          {
            path: '',
            loadChildren: () =>
              import('./features/users/users.routes').then(
                (m) => m.routes
              ),
          },
        ],
      },

      {
        path: 'products',
        loadComponent: () =>
          import('./features/products/products').then((m) => m.ProductsComponent),
        children: [
          {
            path: '',
            redirectTo: 'products-list',
            pathMatch: 'full',
          },

          {
            path: '',
            loadChildren: () => import('./features/products/products.routes').then((m) => m.routes),
          }
        ]
      },

      // {
      //   path: 'inventory',
      //   loadComponent: () =>
      //     import('./features/inventory/inventory').then((m) => m.InventoryComponent),
      //   children: [
      //     {
      //       path: '',
      //       redirectTo: 'inventory-list',
      //       pathMatch: 'full',
      //     },
      //     {
      //       path: 'inventory-list',
      //       loadComponent: () =>
      //         import('./features/inventory/inventory-list/inventory-list').then((m) => m.InventoryListComponent),
      //     },
      //     {
      //       path: 'add-inventory',
      //       loadComponent: () =>
      //         import('./features/inventory/add-inventory/add-inventory').then((m) => m.AddInventoryComponent),
      //     },
      //   ]
      // },

    ],
  },
];