import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { CompanyService } from '../services/company.service';
import { authGuard } from './auth.guard';
import { companySelectedGuard } from './company-selected.guard';
import { guestGuard } from './guest.guard';

describe('Route Guards', () => {
  const dummyRoute = {} as ActivatedRouteSnapshot;
  const dummyState = {} as RouterStateSnapshot;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
  });

  it('authGuard redirects unauthenticated users to /auth/login', () => {
    const router = TestBed.inject(Router);
    const result = TestBed.runInInjectionContext(() => authGuard(dummyRoute, dummyState));

    expect(result).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(result as UrlTree)).toBe('/auth/login');
  });

  it('companySelectedGuard redirects to /auth/company when no company is selected', () => {
    const router = TestBed.inject(Router);
    const result = TestBed.runInInjectionContext(() =>
      companySelectedGuard(dummyRoute, dummyState),
    );

    expect(result).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(result as UrlTree)).toBe('/auth/company');
  });

  it('guestGuard redirects authenticated user without company to /auth/company and with company to /dashboard', () => {
    const router = TestBed.inject(Router);
    const authService = TestBed.inject(AuthService);
    const companyService = TestBed.inject(CompanyService);

    authService.login({
      email: 'mariana.costa@relsys.com.br',
      password: 'secret',
      rememberMe: false,
    });

    const withoutCompany = TestBed.runInInjectionContext(() =>
      guestGuard(dummyRoute, dummyState),
    );
    expect(router.serializeUrl(withoutCompany as UrlTree)).toBe('/auth/company');

    companyService.selectCompany(companyService.companies()[0]);
    const withCompany = TestBed.runInInjectionContext(() => guestGuard(dummyRoute, dummyState));
    expect(router.serializeUrl(withCompany as UrlTree)).toBe('/dashboard');
  });
});
