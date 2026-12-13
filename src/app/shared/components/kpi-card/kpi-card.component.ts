import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { SemanticTone } from '../../../core/models/dashboard.model';

@Component({
  selector: 'app-kpi-card',
  imports: [MatIconModule],
  template: `
    <article
      class="h-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm"
    >
      <header class="flex items-center justify-between gap-gutter-sm">
        <h2 class="font-label text-label-md text-on-surface-variant m-0">
          {{ label() }}
        </h2>
        <mat-icon
          aria-hidden="true"
          class="text-[20px] leading-none"
          [class.text-primary]="tone() === 'default' || tone() === 'primary' || tone() === 'success'"
          [class.text-warning]="tone() === 'warning'"
          [class.text-error]="tone() === 'error'"
          [class.text-info]="tone() === 'info'"
        >
          {{ icon() }}
        </mat-icon>
      </header>

      <div class="flex flex-col gap-gutter-xs">
        <p class="font-headline text-headline-lg text-on-surface tabular-nums m-0">
          {{ value() }}
        </p>
        <p
          class="font-body text-body-sm m-0"
          [class.text-on-surface-variant]="tone() === 'default' || tone() === 'primary'"
          [class.text-success]="tone() === 'success'"
          [class.text-warning]="tone() === 'warning'"
          [class.text-error]="tone() === 'error'"
          [class.text-info]="tone() === 'info'"
        >
          {{ subtitle() }}
        </p>
      </div>
    </article>
  `,
})
export class KpiCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly icon = input.required<string>();
  readonly tone = input<SemanticTone>('default');
}
