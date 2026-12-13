import { TestBed } from '@angular/core/testing';

import { AuthService } from './auth.service';
import { CompanyService } from './company.service';
import { ThemeService } from './theme.service';

describe('Core Services', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    document.documentElement.classList.remove('dark');
    TestBed.configureTestingModule({});
  });

  it('AuthService logs in and clears company on logout', () => {
    const authService = TestBed.inject(AuthService);
    const companyService = TestBed.inject(CompanyService);

    expect(authService.isAuthenticated()).toBe(false);

    const user = authService.login({
      email: 'mariana.costa@relsys.com.br',
      password: 'secret',
      rememberMe: true,
    });

    expect(user.name).toBe('Mariana Costa');
    expect(authService.isAuthenticated()).toBe(true);

    companyService.selectCompany(companyService.companies()[0]);
    expect(companyService.hasSelectedCompany()).toBe(true);

    authService.logout();
    expect(authService.isAuthenticated()).toBe(false);
    expect(companyService.hasSelectedCompany()).toBe(false);
  });

  it('ThemeService toggles between light and dark modes', () => {
    const themeService = TestBed.inject(ThemeService);

    expect(themeService.theme()).toBe('light');
    expect(themeService.isDark()).toBe(false);

    themeService.toggleTheme();
    expect(themeService.theme()).toBe('dark');
    expect(themeService.isDark()).toBe(true);

    themeService.toggleTheme();
    expect(themeService.theme()).toBe('light');
  });
});
