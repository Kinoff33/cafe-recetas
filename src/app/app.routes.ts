import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'registro/telefono',
    loadComponent: () =>
      import('./register/register-phone.page').then((m) => m.RegisterPhonePage),
  },
  {
    path: 'registro/token',
    loadComponent: () =>
      import('./register/register-token.page').then((m) => m.RegisterTokenPage),
  },
  {
    path: 'registro/perfil',
    loadComponent: () =>
      import('./register/register-profile.page').then((m) => m.RegisterProfilePage),
  },
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'earnings',
    loadComponent: () =>
      import('./pages/rides/earnings/earnings.page').then((m) => m.EarningsPage),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'perfil',
    loadComponent: () =>
      import('./perfil/perfil.page').then((m) => m.PerfilPage),
  },
];

