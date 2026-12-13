import { Service, computed, inject } from '@angular/core';

import { DashboardSnapshot } from '../../../core/models/dashboard.model';
import { CompanyService } from '../../../core/services/company.service';

const DEFAULT_SNAPSHOT: DashboardSnapshot = {
  periodLabel: 'Dezembro de 2026',
  monthlyGoalLabel: 'Meta: R$ 450 mil/mês',
  kpis: [
    {
      id: 'monthly-revenue',
      label: 'Faturamento mensal',
      value: 'R$ 482.910,00',
      subtitle: '+12,4% vs. novembro',
      icon: 'payments',
      tone: 'success',
    },
    {
      id: 'open-orders',
      label: 'Pedidos em aberto',
      value: '38',
      subtitle: '11 aguardando faturamento',
      icon: 'shopping_bag',
      tone: 'default',
    },
    {
      id: 'accounts-receivable',
      label: 'Contas a receber',
      value: 'R$ 164.320,00',
      subtitle: 'Vence em até 15 dias',
      icon: 'account_balance_wallet',
      tone: 'default',
    },
    {
      id: 'critical-stock',
      label: 'Estoque crítico',
      value: '14 SKUs',
      subtitle: 'Abaixo do ponto de reposição',
      icon: 'warning',
      tone: 'warning',
    },
  ],
  revenueSeries: [
    { month: 'Jul', value: 380_000, highlight: 'base' },
    { month: 'Ago', value: 410_000, highlight: 'base' },
    { month: 'Set', value: 395_000, highlight: 'base' },
    { month: 'Out', value: 448_000, highlight: 'recent' },
    { month: 'Nov', value: 430_000, highlight: 'recent' },
    { month: 'Dez', value: 483_000, highlight: 'current' },
  ],
  pendingItems: [
    {
      id: 'pending-comercial',
      moduleName: 'Comercial',
      description: '11 pedidos para aprovar',
      count: 11,
      tone: 'primary',
    },
    {
      id: 'pending-crm',
      moduleName: 'CRM',
      description: '6 propostas vencendo hoje',
      count: 6,
      tone: 'info',
    },
    {
      id: 'pending-financeiro',
      moduleName: 'Financeiro',
      description: '7 títulos para conciliar',
      count: 7,
      tone: 'warning',
    },
    {
      id: 'pending-estoque',
      moduleName: 'Estoque',
      description: '14 itens em nível mínimo',
      count: 14,
      tone: 'error',
    },
  ],
  recentOrders: [
    {
      code: 'PV-2026-0418',
      customer: 'Distribuidora Horizonte S.A.',
      issueDate: '11/12/2026',
      status: 'faturado',
      statusLabel: 'Faturado',
      totalAmount: 24850,
    },
    {
      code: 'PV-2026-0417',
      customer: 'Indústria Metalúrgica Atlas Ltda.',
      issueDate: '11/12/2026',
      status: 'em_separacao',
      statusLabel: 'Em separação',
      totalAmount: 18400,
    },
    {
      code: 'PV-2026-0416',
      customer: 'Comercial Paulista de Peças',
      issueDate: '10/12/2026',
      status: 'pendente',
      statusLabel: 'Pendente',
      totalAmount: 9120.5,
    },
  ],
};

@Service()
export class DashboardService {
  private readonly companyService = inject(CompanyService);

  readonly activeCompany = this.companyService.selectedCompany;

  readonly snapshot = computed<DashboardSnapshot>(() => {
    const company = this.companyService.selectedCompany();
    if (!company || company.isHeadquarters) {
      return DEFAULT_SNAPSHOT;
    }

    // Lightweight company-specific variation while keeping mock structure predictable
    return {
      ...DEFAULT_SNAPSHOT,
      monthlyGoalLabel: 'Meta: R$ 320 mil/mês',
    };
  });
}
