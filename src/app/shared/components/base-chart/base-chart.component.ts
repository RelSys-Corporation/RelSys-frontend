import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  ChartConfiguration,
  ChartType,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';

import { ThemeMode, ThemeService } from '../../../core/services/theme.service';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export interface ChartSummaryRow {
  label: string;
  value: string;
}

export type ChartConfigBuilder = (theme: ThemeMode, tokens: CSSStyleDeclaration) => ChartConfiguration;

@Component({
  selector: 'app-base-chart',
  template: `
    <div #container class="relative w-full h-full min-h-[220px]">
      <canvas #canvas role="img" [attr.aria-label]="ariaLabel()"></canvas>
      @if (summaryRows().length > 0) {
        <table class="sr-only">
          <caption>{{ ariaLabel() }}</caption>
          <thead>
            <tr>
              <th scope="col">Período</th>
              <th scope="col">Valor</th>
            </tr>
          </thead>
          <tbody>
            @for (row of summaryRows(); track row.label) {
              <tr>
                <td>{{ row.label }}</td>
                <td>{{ row.value }}</td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
  `,
})
export class BaseChartComponent {
  private readonly themeService = inject(ThemeService);
  private readonly destroyRef = inject(DestroyRef);

  readonly configBuilder = input.required<ChartConfigBuilder>();
  readonly ariaLabel = input.required<string>();
  readonly summaryRows = input<readonly ChartSummaryRow[]>([]);
  readonly chartType = input<ChartType>('bar');

  private readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly containerRef = viewChild<ElementRef<HTMLDivElement>>('container');

  private readonly isViewReady = signal(false);
  private chartInstance: Chart | null = null;
  private resizeObserver: ResizeObserver | null = null;

  constructor() {
    afterNextRender(() => {
      this.isViewReady.set(true);
      this.setupResizeObserver();
    });

    effect(() => {
      if (!this.isViewReady()) {
        return;
      }

      const theme = this.themeService.theme();
      const builder = this.configBuilder();
      this.renderChart(theme, builder);
    });

    this.destroyRef.onDestroy(() => {
      this.resizeObserver?.disconnect();
      this.chartInstance?.destroy();
      this.chartInstance = null;
    });
  }

  private renderChart(theme: ThemeMode, builder: ChartConfigBuilder): void {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) {
      return;
    }

    const tokens = getComputedStyle(document.documentElement);
    const config = builder(theme, tokens);

    if (this.chartInstance) {
      this.chartInstance.destroy();
    }

    this.chartInstance = new Chart(canvas, config);
  }

  private setupResizeObserver(): void {
    const container = this.containerRef()?.nativeElement;
    if (!container || typeof ResizeObserver === 'undefined') {
      return;
    }

    this.resizeObserver = new ResizeObserver(() => {
      this.chartInstance?.resize();
    });
    this.resizeObserver.observe(container);
  }
}
