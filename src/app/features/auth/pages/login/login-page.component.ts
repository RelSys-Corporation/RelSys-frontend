import { Component, inject, signal } from '@angular/core';
import { FormField, email, form, minLength, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';

import { LoginCredentials } from '../../../../core/models/auth.model';
import { AuthService } from '../../../../core/services/auth.service';
import { ThemeService } from '../../../../core/services/theme.service';
import { WipFeedbackService } from '../../../../core/services/wip-feedback.service';
import { BrandLogoComponent } from '../../../../shared/components/brand-logo/brand-logo.component';

@Component({
  selector: 'app-login-page',
  imports: [
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    BrandLogoComponent,
  ],
  template: `
    <div class="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface text-on-surface">
      <!-- Painel institucional azul -->
      <section
        aria-label="Apresentação RelSys"
        class="hidden lg:flex lg:col-span-5 bg-primary text-on-primary p-gutter-xl flex-col justify-between"
      >
        <div>
          <app-brand-logo size="md" variant="inverse" />
        </div>

        <div class="flex flex-col gap-gutter-md max-w-md">
          <h1 class="font-headline text-display-lg text-on-primary text-balance m-0">
            Gestão empresarial integrada em um só lugar.
          </h1>
          <p class="font-body text-body-lg text-on-primary-container text-pretty m-0">
            Controle comercial, relacionamento CRM, fluxo financeiro, estoque e administração do
            sistema com rastreabilidade completa.
          </p>
        </div>

        <div class="grid grid-cols-3 gap-gutter-md pt-gutter-lg border-t border-primary-container">
          <div class="flex flex-col gap-gutter-xs">
            <span class="font-title text-title-md text-on-primary">5 módulos</span>
            <span class="font-body text-body-sm text-on-primary-container">Operação unificada</span>
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <span class="font-title text-title-md text-on-primary">Multiempresa</span>
            <span class="font-body text-body-sm text-on-primary-container">Matriz e filiais</span>
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <span class="font-title text-title-md text-on-primary">Tempo real</span>
            <span class="font-body text-body-sm text-on-primary-container">Indicadores ao vivo</span>
          </div>
        </div>
      </section>

      <!-- Formulário de acesso -->
      <main class="lg:col-span-7 flex items-center justify-center p-gutter-lg sm:p-gutter-xl">
        <div
          class="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg"
        >
          <div class="flex items-center justify-between">
            <div class="lg:hidden">
              <app-brand-logo size="sm" variant="primary" />
            </div>
            <div class="ml-auto">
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
            </div>
          </div>

          <header class="flex flex-col gap-gutter-xs">
            <h2 class="font-headline text-headline-lg text-on-surface m-0">Acessar o RelSys</h2>
            <p class="font-body text-body-md text-on-surface-variant m-0">
              Informe suas credenciais corporativas para selecionar a empresa.
            </p>
          </header>

          <form class="flex flex-col gap-gutter-sm" (submit)="onSubmit($event)" novalidate>
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>E-mail ou usuário</mat-label>
              <mat-icon matPrefix aria-hidden="true">mail</mat-icon>
              <input
                matInput
                type="email"
                inputmode="email"
                autocomplete="username"
                placeholder="nome@relsys.com.br"
                [formField]="loginForm.email"
              />
              @if (showEmailError()) {
                <mat-error>Informe um e-mail corporativo válido.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>Senha</mat-label>
              <mat-icon matPrefix aria-hidden="true">lock</mat-icon>
              <input
                matInput
                [type]="showPassword() ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="Digite sua senha"
                [formField]="loginForm.password"
              />
              <button
                mat-icon-button
                matSuffix
                type="button"
                [attr.aria-label]="showPassword() ? 'Ocultar senha' : 'Mostrar senha'"
                [attr.aria-pressed]="showPassword()"
                (click)="togglePasswordVisibility()"
              >
                <mat-icon aria-hidden="true">
                  {{ showPassword() ? 'visibility_off' : 'visibility' }}
                </mat-icon>
              </button>
              @if (showPasswordError()) {
                <mat-error>A senha deve ter ao menos 4 caracteres.</mat-error>
              }
            </mat-form-field>

            <div class="flex items-center justify-between gap-gutter-sm mb-gutter-sm">
              <mat-checkbox
                [checked]="loginForm.rememberMe().value()"
                (change)="loginForm.rememberMe().value.set($event.checked)"
              >
                <span class="font-body text-body-sm text-on-surface-variant">Manter conectado</span>
              </mat-checkbox>

              <button
                type="button"
                (click)="onForgotPassword()"
                class="font-label text-label-md text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-1 cursor-pointer bg-transparent border-0"
              >
                Esqueci minha senha
              </button>
            </div>

            <button mat-flat-button type="submit" class="w-full">
              <span class="inline-flex items-center justify-center gap-gutter-sm">
                <span class="font-label text-label-lg">Entrar no sistema</span>
                <mat-icon aria-hidden="true" class="text-[18px] leading-none">
                  arrow_forward
                </mat-icon>
              </span>
            </button>
          </form>

          <footer
            class="pt-gutter-md border-t border-outline-variant flex items-center justify-between"
          >
            <span class="font-body text-body-sm text-on-surface-variant">RelSys ERP v4.8</span>
            <span class="font-body text-body-sm text-on-surface-variant">Suporte interno</span>
          </footer>
        </div>
      </main>
    </div>
  `,
})
export class LoginPageComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly wipFeedback = inject(WipFeedbackService);

  protected readonly themeService = inject(ThemeService);
  protected readonly showPassword = signal(false);
  protected readonly submitted = signal(false);

  private readonly credentialsModel = signal<LoginCredentials>({
    email: 'mariana.costa@relsys.com.br',
    password: 'relsys-demo-password',
    rememberMe: true,
  });

  protected readonly loginForm = form(this.credentialsModel, (schemaPath) => {
    required(schemaPath.email, { message: 'Informe seu e-mail.' });
    email(schemaPath.email, { message: 'Informe um e-mail válido.' });
    required(schemaPath.password, { message: 'Informe sua senha.' });
    minLength(schemaPath.password, 4, {
      message: 'A senha deve ter ao menos 4 caracteres.',
    });
  });

  protected showEmailError(): boolean {
    const field = this.loginForm.email();
    return field.invalid() && (field.touched() || this.submitted());
  }

  protected showPasswordError(): boolean {
    const field = this.loginForm.password();
    return field.invalid() && (field.touched() || this.submitted());
  }

  protected togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  protected onForgotPassword(): void {
    this.wipFeedback.notify('Recuperação de senha');
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);

    if (this.loginForm().invalid()) {
      return;
    }

    this.authService.login(this.credentialsModel());
    void this.router.navigate(['/auth/company']);
  }
}
