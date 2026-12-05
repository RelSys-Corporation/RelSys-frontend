import { Component, inject } from '@angular/core';
import { MATERIAL_MODULES } from '../../shared/material/material.imports';
import { AuthService } from '../../core/services/auth-service/auth-service';
import { AsyncPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { filter, switchMap, tap } from 'rxjs';

@Component({
  imports: [
    MATERIAL_MODULES,
    AsyncPipe,
    ReactiveFormsModule
  ],
  standalone: true,
  selector: 'app-company-layout',
  styleUrl: './company-layout.scss',
  templateUrl: './company-layout.html',
})
export class CompanyLayout {
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  authForm = this.fb.group({
    company: this.fb.control<number | null>(null)
  })

  userCompanies$ = this.authService.getUserCompanies().pipe(
    tap(companies => {
      if (companies.length <= 1) {
        const companyId = companies[0]?.companyId ?? null;

        this.authForm.controls.company.setValue(companyId)
        this.submit()
      }
    }),
    filter(companies => companies.length > 1)
  );

  submit() {
    if (this.authForm.valid) {
      const rawValue = this.authForm.getRawValue();

      const userName = sessionStorage.getItem('userName')!;
      const userPassword = sessionStorage.getItem('userPassword')!;
      const companyId = rawValue.company!;

      this.authService.login({
        userName,
        userPassword,
        companyId
      }).pipe(
        switchMap(() => this.authService.setPermissions())
      ).subscribe(() => {
        sessionStorage.removeItem('userName');
        sessionStorage.removeItem('userPassword');

        this.router.navigate(['/main'])
      }
      )
    }
  }
}
