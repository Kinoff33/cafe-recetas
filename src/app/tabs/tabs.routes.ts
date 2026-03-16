import { Routes } from '@angular/router';

export const tabsRoutes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'home',
    redirectTo: 'rides',
    pathMatch: 'full',
  },
  {
    path: 'rides',
    loadComponent: () => import('../pages/rides/rides.page').then((m) => m.RidesPage),
  },
  {
    path: 'earnings',
    loadComponent: () => import('../pages/earnings/earnings.page').then((m) => m.EarningsPage),
  },
  {
    path: 'profile',
    loadComponent: () => import('../pages/profile/profile.page').then((m) => m.ProfilePage),
  },
];
