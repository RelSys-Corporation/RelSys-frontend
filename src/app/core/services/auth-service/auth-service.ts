import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../envirnoment';
import { map, Observable, tap } from 'rxjs';
import { localStorageKeys } from './../../../shared/constant/localStorageKeys'
import { SystemEntities } from '../../../shared/constant/systemEntities.enum';

interface LoginRequest {
  userName: string;
  userPassword: string;
  companyId?: number;
}

interface LoginResponse {}

interface UserCompanies {
  companyId: number,
  companyName: string
}

interface UserPermission {
  entity: string,
  actions: string[]
}

type PermissionsMap = Partial<Record<SystemEntities, string[]>>;

@Service()
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = environment.apiUrl + '/auth';


  login(credentials: LoginRequest): Observable<LoginRequest> {
    return this.http.post<LoginRequest>(`${this.apiUrl}/login`, credentials);
  }

  logout(): void {
    this.router.navigate(['/auth/login']);
  }

  getUserCompanies(): Observable<UserCompanies[]> {
    return this.http.get<UserCompanies[]>(`${environment.apiUrl}/me/companies`);
  }

  private getUserPermissions(): Observable<UserPermission[]> {
    return this.http.get<UserPermission[]>(`${environment.apiUrl}/me/permissions`);
  }

  isAuthenticated(): boolean {
    return true;
  }

  private readonly permissionsMap = signal<PermissionsMap>(
    this.loadFromStorage()
  );

  private loadFromStorage(): PermissionsMap {
    const raw = localStorage.getItem(localStorageKeys.PERMISSION);
    if (!raw) return {};

    try {
      return JSON.parse(raw) as PermissionsMap;
    } catch {
      return {};
    }
  }

  public setPermissions(): Observable<void> {
    return this.getUserPermissions().pipe(
      tap((permissions) => {
        const map = Object.fromEntries(
          permissions.map(p => [p.entity.toUpperCase(), p.actions])
        ) as PermissionsMap;

        this.permissionsMap.set(map);
        localStorage.setItem(localStorageKeys.PERMISSION, JSON.stringify(map));
      }),
      map(() => void 0)
    );
  }

  public havePermission(entity: SystemEntities, action: string): boolean {
    return this.permissionsMap()[entity]?.includes(action) ?? false;
  }

  public getEntityRoute(entity: SystemEntities, baseRoute: string): string | null {
    const actions = this.permissionsMap()[entity] ?? [];

    if (actions.includes('GET')) return `${baseRoute}/view`;
    if (actions.includes('POST')) return `${baseRoute}/new`;
    if (actions.includes('GET_ID') || actions.includes('PUT')) return `${baseRoute}/lookup`;

    return null;
  }
}
