import { Routes } from '@angular/router';

import { authGuard } from '../../core/guards/auth.guard';
import { guestGuard } from '../../core/guards/guest.guard';

export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    title: 'RelSys ERP — Login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/login/login-page.component').then((m) => m.LoginPageComponent),
  },
  {
    path: 'company',
    title: 'RelSys ERP — Seleção de Empresa',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/company-selection/company-selection-page.component').then(
        (m) => m.CompanySelectionPageComponent,
      ),
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login',
  },
];
