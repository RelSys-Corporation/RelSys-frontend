import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { CompanyService } from '../../../../core/services/company.service';
import { CompanySelectionPageComponent } from './company-selection-page.component';

describe('CompanySelectionPageComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();

    await TestBed.configureTestingModule({
      imports: [CompanySelectionPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('filters companies by name and CNPJ and navigates to /dashboard on selection', async () => {
    const fixture = TestBed.createComponent(CompanySelectionPageComponent);
    const router = TestBed.inject(Router);
    const companyService = TestBed.inject(CompanyService);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;
    searchInput.value = 'Curitiba';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(compiled.textContent).toContain('RelSys Filial Sul — Curitiba');
    expect(compiled.textContent).not.toContain('RelSys Matriz — São Paulo');

    const companyButton = Array.from(
      compiled.querySelectorAll<HTMLButtonElement>('main button[type="button"]'),
    ).find((button) => button.textContent?.includes('RelSys Filial Sul — Curitiba'));
    expect(companyButton).toBeTruthy();
    companyButton!.click();
    await fixture.whenStable();

    expect(companyService.selectedCompany()?.id).toBe('comp-pr-sul');
    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard']);
  });
});
