import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { ChartConfiguration } from 'chart.js';

import { OrderStatus } from '../../../../core/models/dashboard.model';
import { WipFeedbackService } from '../../../../core/services/wip-feedback.service';
import {
  BaseChartComponent,
  ChartConfigBuilder,
  ChartSummaryRow,
} from '../../../../shared/components/base-chart/base-chart.component';
import { KpiCardComponent } from '../../../../shared/components/kpi-card/kpi-card.component';
import {
  BadgeTone,
  StatusBadgeComponent,
} from '../../../../shared/components/status-badge/status-badge.component';
import { DashboardService } from '../../services/dashboard.service';

@Component({
  selector: 'app-dashboard-page',
  imports: [
    CurrencyPipe,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    KpiCardComponent,
    StatusBadgeComponent,
    BaseChartComponent,
  ],
  template: `
    <div class="flex flex-col gap-gutter-lg">
      <!-- Cabeçalho da página -->
      <header class="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div class="flex flex-col gap-gutter-xs">
          <h1 class="font-headline text-headline-lg text-on-surface m-0">
            Visão geral da operação
          </h1>
          <p class="font-body text-body-md text-on-surface-variant m-0">
            {{ snapshot().periodLabel }} •
            {{ activeCompany()?.name ?? 'RelSys Matriz — São Paulo' }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-gutter-sm">
          <button mat-stroked-button type="button" (click)="notifyWip('Consultar pedidos')">
            Consultar pedidos
          </button>

          <button mat-flat-button type="button" (click)="notifyWip('Novo pedido')">
            <span class="inline-flex items-center gap-gutter-xs">
              <mat-icon aria-hidden="true" class="text-[18px] leading-none">add</mat-icon>
              <span>Novo pedido</span>
            </span>
          </button>
        </div>
      </header>

      <!-- Grade de KPIs -->
      <section
        aria-label="Indicadores principais"
        class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        @for (kpi of snapshot().kpis; track kpi.id) {
          <app-kpi-card
            [label]="kpi.label"
            [value]="kpi.value"
            [subtitle]="kpi.subtitle"
            [icon]="kpi.icon"
            [tone]="kpi.tone"
          />
        }
      </section>

      <!-- Desempenho (Chart.js) + Pendências por módulo -->
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
        <div
          class="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-lg"
        >
          <header class="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 class="font-title text-title-lg text-on-surface m-0">Faturamento semestral</h2>
              <p class="font-body text-body-sm text-on-surface-variant m-0">
                Comparativo realizado entre Julho e Dezembro de 2026
              </p>
            </div>
            <span class="font-label text-label-md text-primary">
              {{ snapshot().monthlyGoalLabel }}
            </span>
          </header>

          <div class="h-60 w-full">
            <app-base-chart
              [configBuilder]="revenueChartBuilder()"
              [summaryRows]="revenueSummaryRows()"
              ariaLabel="Gráfico de barras de faturamento semestral entre Julho e Dezembro de 2026"
            />
          </div>
        </div>

        <div
          class="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <header>
            <h2 class="font-title text-title-lg text-on-surface m-0">Pendências por módulo</h2>
            <p class="font-body text-body-sm text-on-surface-variant m-0">
              Itens que requerem atenção hoje
            </p>
          </header>

          <div class="flex flex-col divide-y divide-outline-variant">
            @for (item of snapshot().pendingItems; track item.id) {
              <button
                type="button"
                (click)="notifyWip(item.moduleName)"
                class="w-full py-gutter-sm flex items-center justify-between gap-gutter-sm text-left hover:text-primary transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded cursor-pointer bg-transparent border-0"
              >
                <span class="flex flex-col">
                  <span class="font-title text-title-sm text-on-surface">
                    {{ item.moduleName }}
                  </span>
                  <span class="font-body text-body-sm text-on-surface-variant">
                    {{ item.description }}
                  </span>
                </span>

                <app-status-badge [label]="item.count" [tone]="item.tone" [numeric]="true" />
              </button>
            }
          </div>
        </div>
      </section>

      <!-- Tabela recente -->
      <section aria-label="Últimos pedidos de venda" class="flex flex-col gap-gutter-sm">
        <div class="flex items-center justify-between gap-gutter-sm">
          <h2 class="font-title text-title-lg text-on-surface m-0">Últimos pedidos de venda</h2>
          <button
            type="button"
            (click)="notifyWip('Consulta de pedidos')"
            class="font-label text-label-md text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-1 cursor-pointer bg-transparent border-0"
          >
            Ver consulta completa
          </button>
        </div>

        <div
          class="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden"
        >
          <div class="overflow-x-auto">
            <table mat-table [dataSource]="snapshot().recentOrders" class="w-full">
              <ng-container matColumnDef="code">
                <th mat-header-cell *matHeaderCellDef>Código</th>
                <td mat-cell *matCellDef="let order">
                  <span class="font-mono text-mono-sm text-primary">{{ order.code }}</span>
                </td>
              </ng-container>

              <ng-container matColumnDef="customer">
                <th mat-header-cell *matHeaderCellDef>Cliente</th>
                <td mat-cell *matCellDef="let order">
                  <span class="font-body text-body-md text-on-surface">{{ order.customer }}</span>
                </td>
              </ng-container>

              <ng-container matColumnDef="issueDate">
                <th mat-header-cell *matHeaderCellDef>Emissão</th>
                <td mat-cell *matCellDef="let order">
                  <span class="font-body text-body-md text-on-surface-variant tabular-nums">
                    {{ order.issueDate }}
                  </span>
                </td>
              </ng-container>

              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Situação</th>
                <td mat-cell *matCellDef="let order">
                  <app-status-badge
                    [label]="order.statusLabel"
                    [tone]="orderStatusTone(order.status)"
                  />
                </td>
              </ng-container>

              <ng-container matColumnDef="totalAmount">
                <th mat-header-cell *matHeaderCellDef class="text-right">
                  <span class="block text-right">Valor total</span>
                </th>
                <td mat-cell *matCellDef="let order" class="text-right">
                  <span class="block text-right font-body text-body-md text-on-surface tabular-nums">
                    {{ order.totalAmount | currency: 'BRL' : 'symbol' : '1.2-2' }}
                  </span>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr
                mat-row
                *matRowDef="let row; columns: displayedColumns"
                class="hover:bg-surface-container-low transition-colors duration-100"
              ></tr>
            </table>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class DashboardPageComponent {
  private readonly dashboardService = inject(DashboardService);
  private readonly wipFeedback = inject(WipFeedbackService);

  protected readonly activeCompany = this.dashboardService.activeCompany;
  protected readonly snapshot = this.dashboardService.snapshot;
  protected readonly displayedColumns = ['code', 'customer', 'issueDate', 'status', 'totalAmount'];

  protected readonly revenueSummaryRows = computed<readonly ChartSummaryRow[]>(() =>
    this.snapshot().revenueSeries.map((point) => ({
      label: point.month,
      value: `R$ ${(point.value / 1000).toFixed(0)}k`,
    })),
  );

  protected readonly revenueChartBuilder = computed<ChartConfigBuilder>(() => {
    const series = this.snapshot().revenueSeries;

    return (_theme, tokens): ChartConfiguration => {
      const readToken = (name: string, fallback: string) =>
        tokens.getPropertyValue(name).trim() || fallback;

      const primary = readToken('--mat-sys-primary', '#0037b0');
      const secondaryContainer = readToken('--mat-sys-secondary-container', '#b0befe');
      const surfaceVariant = readToken('--mat-sys-surface-variant', '#e0e1f4');
      const onSurfaceVariant = readToken('--mat-sys-on-surface-variant', '#434655');
      const outlineVariant = readToken('--mat-sys-outline-variant', '#c4c5d7');
      const inverseSurface = readToken('--mat-sys-inverse-surface', '#2e3039');
      const inverseOnSurface = readToken('--mat-sys-inverse-on-surface', '#f0f0fb');

      const barColors = series.map((point) => {
        switch (point.highlight) {
          case 'current':
            return primary;
          case 'recent':
            return secondaryContainer;
          default:
            return surfaceVariant;
        }
      });

      return {
        type: 'bar',
        data: {
          labels: series.map((point) => point.month),
          datasets: [
            {
              label: 'Faturamento',
              data: series.map((point) => point.value),
              backgroundColor: barColors,
              borderRadius: { topLeft: 6, topRight: 6 },
              borderSkipped: 'bottom',
              maxBarThickness: 44,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false,
            },
            tooltip: {
              backgroundColor: inverseSurface,
              titleColor: inverseOnSurface,
              bodyColor: inverseOnSurface,
              padding: 10,
              cornerRadius: 8,
              displayColors: false,
              callbacks: {
                label: (ctx) => {
                  const val = Number(ctx.raw ?? 0);
                  return val.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                    maximumFractionDigits: 0,
                  });
                },
              },
            },
          },
          scales: {
            x: {
              grid: {
                display: false,
              },
              border: {
                color: outlineVariant,
              },
              ticks: {
                color: onSurfaceVariant,
                font: {
                  family: 'Instrument Sans, sans-serif',
                  size: 12,
                  weight: 600,
                },
              },
            },
            y: {
              beginAtZero: true,
              suggestedMax: 520_000,
              border: {
                display: false,
              },
              grid: {
                color: outlineVariant,
              },
              ticks: {
                color: onSurfaceVariant,
                font: {
                  family: 'Instrument Sans, sans-serif',
                  size: 12,
                },
                callback: (value) => `${Number(value) / 1000}k`,
              },
            },
          },
        },
      };
    };
  });

  protected notifyWip(featureName: string): void {
    this.wipFeedback.notify(featureName);
  }

  protected orderStatusTone(status: OrderStatus): BadgeTone {
    switch (status) {
      case 'faturado':
        return 'success';
      case 'em_separacao':
        return 'info';
      case 'pendente':
        return 'warning';
    }
  }
}
