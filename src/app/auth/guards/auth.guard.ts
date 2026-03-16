import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionStorageService } from '../../services/session-storage.service';

export const authGuard: CanActivateFn = async () => {
  const router = inject(Router);
  const sessionStorageService = inject(SessionStorageService);
  const hasSession = await sessionStorageService.hasSession();

  return hasSession ? true : router.parseUrl('/login');
};
