import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'main'
  },
  {
    path: 'main',
    component: MainLayout
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(subRoute => subRoute.authRoutes)
  },
  {
    path: '404',
    component: MainLayout,
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./layout/not-found-layout/not-found-layout').then(component => component.NotFoundLayout)
      }
    ]
  },
  {
    path: '**',
    redirectTo: '404'
  }
];
