import { Service, computed, inject, signal } from '@angular/core';

import { LoginCredentials, User } from '../models/auth.model';
import { CompanyService } from './company.service';

const AUTH_STORAGE_KEY = 'relsys.auth.user';

@Service()
export class AuthService {
  private readonly companyService = inject(CompanyService);
  private readonly _currentUser = signal<User | null>(this.readStoredUser());

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);

  login(credentials: LoginCredentials): User {
    const normalizedEmail = credentials.email.trim().toLowerCase();
    const user: User = {
      id: 'usr-001',
      name: this.resolveDisplayName(normalizedEmail),
      email: normalizedEmail,
      role: 'Administrador Geral',
    };

    this._currentUser.set(user);
    this.persistUser(user, credentials.rememberMe);
    return user;
  }

  logout(): void {
    this._currentUser.set(null);
    this.companyService.clearCompany();
    this.clearStoredUser();
  }

  private resolveDisplayName(email: string): string {
    if (email === 'mariana.costa@relsys.com.br') {
      return 'Mariana Costa';
    }
    const localPart = email.split('@')[0] ?? 'Usuário';
    return localPart
      .split(/[._-]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

  private readStoredUser(): User | null {
    try {
      const raw =
        globalThis.localStorage?.getItem(AUTH_STORAGE_KEY) ??
        globalThis.sessionStorage?.getItem(AUTH_STORAGE_KEY);
      if (!raw) {
        return null;
      }
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }

  private persistUser(user: User, rememberMe: boolean): void {
    try {
      const serialized = JSON.stringify(user);
      if (rememberMe) {
        globalThis.localStorage?.setItem(AUTH_STORAGE_KEY, serialized);
        globalThis.sessionStorage?.removeItem(AUTH_STORAGE_KEY);
      } else {
        globalThis.sessionStorage?.setItem(AUTH_STORAGE_KEY, serialized);
        globalThis.localStorage?.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }

  private clearStoredUser(): void {
    try {
      globalThis.localStorage?.removeItem(AUTH_STORAGE_KEY);
      globalThis.sessionStorage?.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }
}
