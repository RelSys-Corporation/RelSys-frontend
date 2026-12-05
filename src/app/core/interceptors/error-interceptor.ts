import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NavigationEnd, Router } from '@angular/router';
import { catchError, filter, throwError } from 'rxjs';

export const SILENT_ERROR = new HttpContextToken<boolean>(() => false);

export const ErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const snackBar = inject(MatSnackBar);
  const router = inject(Router);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (!router.url.startsWith('/login') && err.status === 401) {
        router.navigate(['login']);
        snackBar.open('Sua sessão expirou. Faça login novamente.', 'Fechar', {
          duration: 5000
        })
        return throwError(() => err);
      }


      if (req.context.get(SILENT_ERROR))
        return throwError(() => err);

      const message = err.error?.errorMessage || 'Ocorreu um erro inesperado. Tente novamente mais tarde.';

      snackBar.open(message, 'Fechar', {
        duration: 5000
      })

      return throwError(() => err);
    })
  )
}
