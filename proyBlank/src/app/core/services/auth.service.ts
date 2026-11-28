import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { ApiConfigService } from './api-config.service';
import { LoginResponse, SesionUsuario } from '../models/biblioteca.model';

const CLAVE_SESION = 'biblioteca_movil_sesion';

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private readonly http: HttpClient, private readonly api: ApiConfigService) {}

  iniciar(login: string, passwd: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.api.url()}/auth/login`, {
      login: login.trim(), passwd,
    }).pipe(tap(respuesta => {
      if (!respuesta?.token || !respuesta.login) {
        throw new Error('El servidor no devolvió una sesión válida.');
      }
      const sesion: SesionUsuario = {
        token: respuesta.token,
        login: respuesta.login,
        nombre: respuesta.user || respuesta.login,
      };
      sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    }));
  }

  sesion(): SesionUsuario | null {
    try {
      const raw = sessionStorage.getItem(CLAVE_SESION);
      if (!raw) return null;
      const sesion = JSON.parse(raw) as SesionUsuario;
      return typeof sesion.token === 'string' && sesion.token && typeof sesion.login === 'string'
        ? sesion : null;
    } catch {
      return null;
    }
  }

  token(): string { return this.sesion()?.token ?? ''; }
  autenticado(): boolean { return Boolean(this.token()); }

  salir(): void {
    const token = this.token();
    // Si el dispositivo no tiene conexión, la sesión local se cierra de igual modo.
    if (token) this.http.post(`${this.api.url()}/auth/logout`, {}).subscribe({
      error: () => { /* el token local ya queda eliminado */ },
    });
    this.limpiar();
  }

  limpiar(): void { sessionStorage.removeItem(CLAVE_SESION); }
}
