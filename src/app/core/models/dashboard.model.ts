export type SemanticTone = 'default' | 'primary' | 'success' | 'warning' | 'info' | 'error';

export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  subtitle: string;
  icon: string;
  tone: SemanticTone;
}

export interface MonthlyRevenuePoint {
  month: string;
  value: number;
  highlight: 'base' | 'recent' | 'current';
}

export interface ModulePendingItem {
  id: string;
  moduleName: string;
  description: string;
  count: number;
  tone: Exclude<SemanticTone, 'default'>;
}

export type OrderStatus = 'faturado' | 'em_separacao' | 'pendente';

export interface SalesOrder {
  code: string;
  customer: string;
  issueDate: string;
  status: OrderStatus;
  statusLabel: string;
  totalAmount: number;
}

export interface DashboardSnapshot {
  periodLabel: string;
  monthlyGoalLabel: string;
  kpis: KpiMetric[];
  revenueSeries: MonthlyRevenuePoint[];
  pendingItems: ModulePendingItem[];
  recentOrders: SalesOrder[];
}
