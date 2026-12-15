import { Service, computed, signal } from '@angular/core';

import { Company } from '../models/company.model';

const COMPANY_STORAGE_KEY = 'relsys.selected.company';

const MOCK_COMPANIES: readonly Company[] = [
  {
    id: 'comp-sp-matriz',
    initials: 'RM',
    name: 'RelSys Matriz — São Paulo',
    shortName: 'RelSys Matriz — SP',
    cnpj: '18.492.310/0001-42',
    status: 'matriz',
    statusLabel: 'Matriz',
    profile: 'Administrador Geral',
    isHeadquarters: true,
  },
  {
    id: 'comp-pr-sul',
    initials: 'RS',
    name: 'RelSys Filial Sul — Curitiba',
    shortName: 'RelSys Filial Sul — PR',
    cnpj: '18.492.310/0002-23',
    status: 'ativa',
    statusLabel: 'Ativa',
    profile: 'Gestor Comercial',
    isHeadquarters: false,
  },
  {
    id: 'comp-sp-campinas',
    initials: 'RL',
    name: 'RelSys Logística — Campinas',
    shortName: 'RelSys Logística — SP',
    cnpj: '18.492.310/0003-04',
    status: 'ativa',
    statusLabel: 'Ativa',
    profile: 'Supervisor de Estoque',
    isHeadquarters: false,
  },
  {
    id: 'comp-mg-bh',
    initials: 'RB',
    name: 'RelSys Serviços — Belo Horizonte',
    shortName: 'RelSys Serviços — MG',
    cnpj: '18.492.310/0004-95',
    status: 'fechamento',
    statusLabel: 'Fechamento',
    profile: 'Analista Financeiro',
    isHeadquarters: false,
  },
];

@Service()
export class CompanyService {
  private readonly _companies = signal<readonly Company[]>(MOCK_COMPANIES);
  private readonly _selectedCompany = signal<Company | null>(this.readStoredCompany());

  readonly companies = this._companies.asReadonly();
  readonly selectedCompany = this._selectedCompany.asReadonly();
  readonly hasSelectedCompany = computed(() => this._selectedCompany() !== null);

  selectCompany(company: Company): void {
    this._selectedCompany.set(company);
    this.persistCompany(company);
  }

  clearCompany(): void {
    this._selectedCompany.set(null);
    try {
      globalThis.sessionStorage?.removeItem(COMPANY_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }

  private readStoredCompany(): Company | null {
    try {
      const id = globalThis.sessionStorage?.getItem(COMPANY_STORAGE_KEY);
      if (!id) {
        return null;
      }
      return MOCK_COMPANIES.find((company) => company.id === id) ?? null;
    } catch {
      return null;
    }
  }

  private persistCompany(company: Company): void {
    try {
      globalThis.sessionStorage?.setItem(COMPANY_STORAGE_KEY, company.id);
    } catch {
      // Ignore storage access errors
    }
  }
}
