import { Service, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Service()
export class WipFeedbackService {
  private readonly snackBar = inject(MatSnackBar);

  notify(featureName?: string): void {
    const message = featureName
      ? `${featureName}: WIP - Em desenvolvimento`
      : 'WIP - Em desenvolvimento';

    this.snackBar.open(message, 'Fechar', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      politeness: 'polite',
    });
  }
}
