import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/layout/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'ingresos',
        loadComponent: () =>
          import('./features/ingresos/ingresos.component').then((m) => m.IngresosComponent),
      },
      {
        path: 'egresos',
        loadComponent: () =>
          import('./features/egresos/egresos.component').then((m) => m.EgresosComponent),
      },
      {
        path: 'tipos-gasto',
        loadComponent: () =>
          import('./features/tipos-gasto/tipos-gasto.component').then((m) => m.TiposGastoComponent),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
