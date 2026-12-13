import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { CompanyService } from '../services/company.service';

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const companyService = inject(CompanyService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree([
    companyService.hasSelectedCompany() ? '/dashboard' : '/auth/company',
  ]);
};
