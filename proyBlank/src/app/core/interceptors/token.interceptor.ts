import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ApiConfigService } from '../services/api-config.service';
import { AuthService } from '../services/auth.service';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  // Nunca enviar el JWT a un host diferente del backend configurado.
  const api = inject(ApiConfigService).url().replace(/\/$/, '');
  const local = req.url.startsWith(`${api}/`);
  const login = req.url === `${api}/auth/login`;
  const token = auth.token();
  const solicitud = local && !login && token ? req.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  }) : req;
  return next(solicitud).pipe(catchError((error: HttpErrorResponse) => {
    if (local && !login && error.status === 401) {
      auth.limpiar();
      void router.navigate(['/home'], { queryParams: { sesion: 'vencida' } });
    }
    return throwError(() => error);
  }));
};
