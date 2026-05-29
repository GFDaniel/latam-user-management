import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { LoggerService } from '../services/logger.service';
import { NotificationService } from '../services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const logger = inject(LoggerService);
  const notifier = inject(NotificationService);

  return next(req).pipe(
    catchError((error: any) => {
      let errorMessage = 'Ha ocurrido un error inesperado de red.';
      
      if (error instanceof HttpErrorResponse) {
        logger.error(`HTTP Error Response [${error.status}]: ${error.message}`, error);
        
        if (error.status === 404) {
          errorMessage = 'El recurso solicitado no fue encontrado.';
        } else if (error.status === 400) {
          errorMessage = error.error?.message || 'Solicitud incorrecta. Verifique los datos.';
        } else if (error.status === 401) {
          errorMessage = 'No autorizado. Por favor inicie sesión nuevamente.';
        } else if (error.status === 403) {
          errorMessage = 'Acceso prohibido. No tiene permisos para este recurso.';
        } else if (error.status >= 500) {
          errorMessage = 'Error del servidor. Intente de nuevo más tarde.';
        }
      } else {
        logger.error('Client-side or unexpected error:', error);
      }
      
      notifier.showError(errorMessage);
      return throwError(() => error);
    })
  );
};
