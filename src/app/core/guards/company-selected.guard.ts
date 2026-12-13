import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { CompanyService } from '../services/company.service';

export const companySelectedGuard: CanActivateFn = () => {
  const companyService = inject(CompanyService);
  const router = inject(Router);

  if (companyService.hasSelectedCompany()) {
    return true;
  }

  return router.createUrlTree(['/auth/company']);
};
