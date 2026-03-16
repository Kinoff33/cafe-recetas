import { Routes } from '@angular/router';
import { authGuard } from './auth/guards/auth.guard';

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
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'tabs',
    canActivate: [authGuard],
    loadComponent: () => import('./tabs/tabs.page').then((m) => m.TabsPage),
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.tabsRoutes),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.page').then((m) => m.LoginPage),
  },
];

