export type CompanyStatus = 'matriz' | 'ativa' | 'fechamento';

export interface Company {
  id: string;
  initials: string;
  name: string;
  shortName: string;
  cnpj: string;
  status: CompanyStatus;
  statusLabel: string;
  profile: string;
  isHeadquarters: boolean;
}
