import { Component, input } from '@angular/core';

export type BadgeTone = 'primary' | 'success' | 'warning' | 'info' | 'error';

@Component({
  selector: 'app-status-badge',
  template: `
    <span
      role="status"
      class="inline-flex items-center justify-center rounded-full font-label text-label-md"
      [class.px-gutter-sm]="!numeric()"
      [class.py-1]="!numeric()"
      [class.min-w-[24px]]="numeric()"
      [class.h-6]="numeric()"
      [class.px-2]="numeric()"
      [class.tabular-nums]="numeric()"
      [class.bg-primary]="tone() === 'primary'"
      [class.text-on-primary]="tone() === 'primary'"
      [class.bg-success-container]="tone() === 'success'"
      [class.text-on-success-container]="tone() === 'success'"
      [class.bg-warning-container]="tone() === 'warning'"
      [class.text-on-warning-container]="tone() === 'warning'"
      [class.bg-info-container]="tone() === 'info'"
      [class.text-on-info-container]="tone() === 'info'"
      [class.bg-error-container]="tone() === 'error'"
      [class.text-on-error-container]="tone() === 'error'"
    >
      {{ label() }}
    </span>
  `,
})
export class StatusBadgeComponent {
  readonly label = input.required<string | number>();
  readonly tone = input<BadgeTone>('info');
  readonly numeric = input(false);
}
