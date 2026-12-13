import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { CompanyService } from '../../../core/services/company.service';
import { ThemeService } from '../../../core/services/theme.service';
import { WipFeedbackService } from '../../../core/services/wip-feedback.service';
import { BrandLogoComponent } from '../../components/brand-logo/brand-logo.component';

interface SidebarModuleItem {
  id: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-main-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDividerModule,
    BrandLogoComponent,
  ],
  template: `
    <div class="min-h-screen flex flex-col bg-surface text-on-surface">
      <a
        href="#main-content"
        class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-gutter-md focus:py-gutter-sm focus:rounded focus:bg-primary focus:text-on-primary font-label text-label-md"
      >
        Ir para o conteúdo principal
      </a>

      <!-- Barra superior fixa -->
      <mat-toolbar class="border-b border-outline-variant sticky top-0 z-30 px-gutter-md sm:px-gutter-lg">
        <div class="w-full flex items-center justify-between gap-gutter-md">
          <div class="flex items-center gap-gutter-sm sm:gap-gutter-md">
            <button
              mat-icon-button
              type="button"
              aria-label="Alternar menu lateral"
              [attr.aria-expanded]="sidenavOpen()"
              (click)="toggleSidenav()"
            >
              <mat-icon aria-hidden="true">menu</mat-icon>
            </button>

            <a
              routerLink="/dashboard"
              class="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
            >
              <app-brand-logo size="sm" variant="primary" />
            </a>
          </div>

          <div class="flex items-center gap-gutter-xs sm:gap-gutter-sm">
            @if (selectedCompany(); as company) {
              <a
                routerLink="/auth/company"
                aria-label="Trocar empresa ativa"
                class="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-1.5 rounded-full bg-surface-container-low border border-outline-variant text-on-surface hover:border-primary transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <mat-icon aria-hidden="true" class="text-[16px] leading-none text-primary">
                  apartment
                </mat-icon>
                <span class="font-label text-label-md">{{ company.shortName }}</span>
              </a>
            }

            <button
              mat-icon-button
              type="button"
              [attr.aria-label]="themeService.isDark() ? 'Alternar para tema claro' : 'Alternar para tema escuro'"
              (click)="themeService.toggleTheme()"
            >
              <mat-icon aria-hidden="true">
                {{ themeService.isDark() ? 'light_mode' : 'dark_mode' }}
              </mat-icon>
            </button>

            <button
              type="button"
              [matMenuTriggerFor]="userMenu"
              aria-label="Menu do usuário"
              class="inline-flex items-center gap-gutter-sm px-gutter-sm py-1.5 rounded hover:bg-surface-container-low transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <mat-icon aria-hidden="true" class="text-[28px] leading-none text-primary">
                account_circle
              </mat-icon>
              <span class="font-label text-label-lg text-on-surface hidden md:inline">
                {{ currentUser()?.name ?? 'Usuário' }}
              </span>
            </button>

            <mat-menu #userMenu="matMenu" xPosition="before">
              <div class="px-gutter-md py-gutter-sm">
                <p class="font-title text-title-sm text-on-surface m-0">
                  {{ currentUser()?.name ?? 'Usuário' }}
                </p>
                <p class="font-body text-body-sm text-on-surface-variant m-0">
                  {{ currentUser()?.email }}
                </p>
              </div>
              <mat-divider />
              <button mat-menu-item type="button" routerLink="/auth/company">
                <mat-icon aria-hidden="true">swap_horiz</mat-icon>
                <span>Trocar empresa</span>
              </button>
              <button mat-menu-item type="button" (click)="logout()">
                <mat-icon aria-hidden="true">logout</mat-icon>
                <span>Encerrar sessão</span>
              </button>
            </mat-menu>
          </div>
        </div>
      </mat-toolbar>

      <!-- Sidenav + Área Principal -->
      <mat-sidenav-container class="flex-1">
        <mat-sidenav
          [mode]="isMobile() ? 'over' : 'side'"
          [opened]="sidenavOpen()"
          (closedStart)="sidenavOpen.set(false)"
          class="border-r border-outline-variant"
        >
          <div class="h-full flex flex-col justify-between p-gutter-md">
            <nav aria-label="Navegação principal" class="flex flex-col gap-gutter-xs">
              <a
                routerLink="/dashboard"
                routerLinkActive="bg-primary text-on-primary"
                [routerLinkActiveOptions]="{ exact: true }"
                (click)="closeOnMobile()"
                class="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded font-label text-label-lg transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <mat-icon aria-hidden="true" class="text-[20px] leading-none">dashboard</mat-icon>
                <span>Dashboard</span>
              </a>

              <div class="pt-gutter-md pb-gutter-xs px-gutter-md">
                <span class="font-label text-label-md text-on-surface-variant uppercase">
                  Módulos
                </span>
              </div>

              @for (item of modules; track item.id) {
                <button
                  type="button"
                  (click)="openWipModule(item.label)"
                  class="w-full flex items-center justify-between px-gutter-md py-gutter-sm rounded text-on-surface-variant font-label text-label-lg hover:bg-surface-container-low hover:text-on-surface transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer text-left"
                >
                  <span class="flex items-center gap-gutter-sm">
                    <mat-icon aria-hidden="true" class="text-[20px] leading-none">
                      {{ item.icon }}
                    </mat-icon>
                    <span>{{ item.label }}</span>
                  </span>
                </button>
              }
            </nav>

            <div class="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-xs">
              <a
                routerLink="/auth/company"
                (click)="closeOnMobile()"
                class="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded text-on-surface-variant font-label text-label-md hover:bg-surface-container-low hover:text-on-surface transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <mat-icon aria-hidden="true" class="text-[18px] leading-none">swap_horiz</mat-icon>
                <span>Trocar empresa</span>
              </a>

              <button
                type="button"
                (click)="logout()"
                class="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded text-on-surface-variant font-label text-label-md hover:bg-surface-container-low hover:text-error transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer text-left"
              >
                <mat-icon aria-hidden="true" class="text-[18px] leading-none">logout</mat-icon>
                <span>Encerrar sessão</span>
              </button>
            </div>
          </div>
        </mat-sidenav>

        <mat-sidenav-content>
          <main id="main-content" class="p-gutter-md sm:p-gutter-lg min-w-0">
            <router-outlet />
          </main>
        </mat-sidenav-content>
      </mat-sidenav-container>
    </div>
  `,
})
export class MainShellComponent {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly companyService = inject(CompanyService);
  private readonly wipFeedback = inject(WipFeedbackService);

  protected readonly themeService = inject(ThemeService);
  protected readonly currentUser = this.authService.currentUser;
  protected readonly selectedCompany = this.companyService.selectedCompany;

  protected readonly isMobile = signal(false);
  protected readonly sidenavOpen = signal(true);

  protected readonly modules: readonly SidebarModuleItem[] = [
    { id: 'comercial', label: 'Comercial', icon: 'shopping_cart' },
    { id: 'crm', label: 'CRM', icon: 'groups' },
    { id: 'financeiro', label: 'Financeiro', icon: 'account_balance' },
    { id: 'estoque', label: 'Estoque', icon: 'inventory_2' },
    { id: 'sistema', label: 'Sistema', icon: 'settings' },
  ];

  constructor() {
    this.breakpointObserver
      .observe(['(max-width: 1023px)'])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((state) => {
        this.isMobile.set(state.matches);
        this.sidenavOpen.set(!state.matches);
      });
  }

  protected toggleSidenav(): void {
    this.sidenavOpen.update((open) => !open);
  }

  protected closeOnMobile(): void {
    if (this.isMobile()) {
      this.sidenavOpen.set(false);
    }
  }

  protected openWipModule(moduleName: string): void {
    this.wipFeedback.notify(moduleName);
    this.closeOnMobile();
  }

  protected logout(): void {
    this.authService.logout();
    void this.router.navigate(['/auth/login']);
  }
}
