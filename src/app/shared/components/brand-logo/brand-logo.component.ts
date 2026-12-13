import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-brand-logo',
  template: `
    <span class="inline-flex items-center gap-gutter-sm">
      <span
        class="rounded flex items-center justify-center shrink-0"
        [class.w-8]="size() === 'sm'"
        [class.h-8]="size() === 'sm'"
        [class.w-10]="size() === 'md'"
        [class.h-10]="size() === 'md'"
        [class.bg-primary]="variant() === 'primary'"
        [class.text-on-primary]="variant() === 'primary'"
        [class.bg-surface-container-lowest]="variant() === 'inverse'"
        [class.text-primary]="variant() === 'inverse'"
      >
        <svg
          [class.w-5]="size() === 'sm'"
          [class.h-5]="size() === 'sm'"
          [class.w-6]="size() === 'md'"
          [class.h-6]="size() === 'md'"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="8" height="8" rx="2" fill="currentColor" />
          <rect x="13" y="3" width="8" height="8" rx="2" fill="currentColor" opacity="0.7" />
          <rect x="3" y="13" width="8" height="8" rx="2" fill="currentColor" opacity="0.7" />
          <rect x="13" y="13" width="8" height="8" rx="2" fill="currentColor" />
        </svg>
      </span>
      <span
        class="font-headline"
        [class.text-headline-sm]="size() === 'sm'"
        [class.text-headline-md]="size() === 'md'"
        [class.text-primary]="variant() === 'primary'"
        [class.text-on-primary]="variant() === 'inverse'"
      >
        {{ label() }}
      </span>
    </span>
  `,
})
export class BrandLogoComponent {
  readonly variant = input<'primary' | 'inverse'>('primary');
  readonly size = input<'sm' | 'md'>('sm');
  readonly label = input('RelSys');

  readonly isInverse = computed(() => this.variant() === 'inverse');
}
