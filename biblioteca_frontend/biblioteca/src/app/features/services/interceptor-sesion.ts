import { environment } from '../../../environments/environment';
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { SesionService } from './sesion.service';

export const interceptorSesion: HttpInterceptorFn = (request, next) => {
  const sesion = inject(SesionService);
  if (request.url.startsWith(`${environment.apiUrl}/api/`) && sesion.token) {
    const headers: Record<string, string> = { Authorization: `Bearer ${sesion.token}` };
    if (sesion.rolActivo !== null) {
      headers['X-Rol-Activo'] = String(sesion.rolActivo);
    }
    request = request.clone({ setHeaders: headers });
  }
  return next(request);
};
