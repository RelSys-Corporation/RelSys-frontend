import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';

import { Company, CompanyStatus } from '../../../../core/models/company.model';
import { AuthService } from '../../../../core/services/auth.service';
import { CompanyService } from '../../../../core/services/company.service';
import { ThemeService } from '../../../../core/services/theme.service';
import { BrandLogoComponent } from '../../../../shared/components/brand-logo/brand-logo.component';
import {
  BadgeTone,
  StatusBadgeComponent,
} from '../../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-company-selection-page',
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    BrandLogoComponent,
    StatusBadgeComponent,
  ],
  template: `
    <div class="min-h-screen flex flex-col bg-surface text-on-surface">
      <!-- Barra superior simplificada pós-login -->
      <header
        class="h-16 bg-surface-container-lowest border-b border-outline-variant px-gutter-md sm:px-gutter-lg flex items-center justify-between sticky top-0 z-30"
      >
        <app-brand-logo size="sm" variant="primary" />

        <div class="flex items-center gap-gutter-sm sm:gap-gutter-md">
          <button
            mat-icon-button
            type="button"
            [attr.aria-label]="
              themeService.isDark() ? 'Alternar para tema claro' : 'Alternar para tema escuro'
            "
            (click)="themeService.toggleTheme()"
          >
            <mat-icon aria-hidden="true">
              {{ themeService.isDark() ? 'light_mode' : 'dark_mode' }}
            </mat-icon>
          </button>

          <div class="flex items-center gap-gutter-sm">
            <mat-icon aria-hidden="true" class="text-[24px] leading-none text-primary">
              account_circle
            </mat-icon>
            <span class="font-label text-label-lg text-on-surface hidden sm:inline">
              {{ currentUser()?.name ?? 'Mariana Costa' }}
            </span>
          </div>

          <button mat-stroked-button type="button" (click)="logout()">
            <span class="inline-flex items-center gap-gutter-xs">
              <mat-icon aria-hidden="true" class="text-[16px] leading-none">logout</mat-icon>
              <span>Sair</span>
            </span>
          </button>
        </div>
      </header>

      <!-- Conteúdo centralizado de seleção de empresa -->
      <main class="flex-1 flex items-center justify-center p-gutter-lg sm:p-gutter-xl">
        <div class="w-full max-w-4xl flex flex-col gap-gutter-lg">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div class="flex flex-col gap-gutter-xs">
              <h1 class="font-headline text-headline-lg text-on-surface m-0">
                Selecione a empresa
              </h1>
              <p class="font-body text-body-md text-on-surface-variant m-0">
                Escolha a unidade ou filial para carregar os módulos e dados operacionais do RelSys.
              </p>
            </div>

            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full sm:w-72">
              <mat-icon matPrefix aria-hidden="true">search</mat-icon>
              <input
                matInput
                type="search"
                aria-label="Filtrar empresas por nome ou CNPJ"
                placeholder="Filtrar por nome ou CNPJ..."
                [value]="searchTerm()"
                (input)="onSearchInput($event)"
              />
              @if (searchTerm()) {
                <button
                  mat-icon-button
                  matSuffix
                  type="button"
                  aria-label="Limpar filtro"
                  (click)="clearSearch()"
                >
                  <mat-icon aria-hidden="true">close</mat-icon>
                </button>
              }
            </mat-form-field>
          </div>

          @if (filteredCompanies().length > 0) {
            <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
              @for (company of filteredCompanies(); track company.id) {
                <button
                  type="button"
                  (click)="selectCompany(company)"
                  class="h-full text-left bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md transition-colors duration-100 hover:border-primary hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                >
                  <header class="w-full flex items-start justify-between gap-gutter-sm">
                    <div class="flex items-center gap-gutter-sm min-w-0">
                      <div
                        class="w-10 h-10 rounded flex items-center justify-center font-headline text-title-md shrink-0"
                        [class.bg-primary]="company.isHeadquarters"
                        [class.text-on-primary]="company.isHeadquarters"
                        [class.bg-surface-container]="!company.isHeadquarters"
                        [class.text-primary]="!company.isHeadquarters"
                      >
                        {{ company.initials }}
                      </div>
                      <div class="flex flex-col min-w-0">
                        <h2 class="font-title text-title-lg text-on-surface m-0 truncate">
                          {{ company.name }}
                        </h2>
                        <span class="font-mono text-mono-sm text-on-surface-variant">
                          CNPJ {{ company.cnpj }}
                        </span>
                      </div>
                    </div>

                    <app-status-badge
                      [label]="company.statusLabel"
                      [tone]="statusTone(company.status)"
                    />
                  </header>

                  <footer
                    class="w-full flex items-center justify-between pt-gutter-sm border-t border-outline-variant"
                  >
                    <span class="font-body text-body-sm text-on-surface-variant">
                      Perfil: {{ company.profile }}
                    </span>
                    <span class="inline-flex items-center gap-1 font-label text-label-md text-primary">
                      <span>Acessar</span>
                      <mat-icon aria-hidden="true" class="text-[18px] leading-none">
                        arrow_forward
                      </mat-icon>
                    </span>
                  </footer>
                </button>
              }
            </div>
          } @else {
            <div
              role="status"
              class="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm"
            >
              <mat-icon aria-hidden="true" class="text-[32px] text-on-surface-variant">
                domain_disabled
              </mat-icon>
              <p class="font-title text-title-md text-on-surface m-0">
                Nenhuma empresa encontrada para "{{ searchTerm() }}"
              </p>
              <p class="font-body text-body-sm text-on-surface-variant m-0">
                Verifique o nome da unidade ou o número do CNPJ e tente novamente.
              </p>
              <button mat-stroked-button type="button" (click)="clearSearch()">
                Limpar filtro
              </button>
            </div>
          }
        </div>
      </main>
    </div>
  `,
})
export class CompanySelectionPageComponent {
  private readonly authService = inject(AuthService);
  private readonly companyService = inject(CompanyService);
  private readonly router = inject(Router);

  protected readonly themeService = inject(ThemeService);
  protected readonly currentUser = this.authService.currentUser;
  protected readonly searchTerm = signal('');

  protected readonly filteredCompanies = computed(() => {
    const rawTerm = this.searchTerm().trim().toLowerCase();
    if (!rawTerm) {
      return this.companyService.companies();
    }

    const digitsTerm = rawTerm.replace(/\D/g, '');
    return this.companyService.companies().filter((company) => {
      const matchesName = company.name.toLowerCase().includes(rawTerm);
      const matchesCnpj =
        company.cnpj.toLowerCase().includes(rawTerm) ||
        (digitsTerm.length > 0 && company.cnpj.replace(/\D/g, '').includes(digitsTerm));
      return matchesName || matchesCnpj;
    });
  });

  protected onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
  }

  protected clearSearch(): void {
    this.searchTerm.set('');
  }

  protected selectCompany(company: Company): void {
    this.companyService.selectCompany(company);
    void this.router.navigate(['/dashboard']);
  }

  protected logout(): void {
    this.authService.logout();
    void this.router.navigate(['/auth/login']);
  }

  protected statusTone(status: CompanyStatus): BadgeTone {
    switch (status) {
      case 'matriz':
        return 'info';
      case 'ativa':
        return 'success';
      case 'fechamento':
        return 'warning';
    }
  }
}
