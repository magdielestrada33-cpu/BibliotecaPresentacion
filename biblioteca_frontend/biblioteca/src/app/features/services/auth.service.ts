import { environment } from '../../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { SesionService } from './sesion.service';
import { UsuarioAutenticado } from '../model/usuario-autenticado';

export interface LoginRequest {
  login: string;
  passwd: string;

}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly url = `${environment.apiUrl}/api/auth/login`;

  constructor(private readonly http: HttpClient, private readonly sesion: SesionService) {}

  login(datos: LoginRequest): Observable<UsuarioAutenticado> {
    return this.http.post<UsuarioAutenticado>(this.url, datos).pipe(tap(usuario => this.sesion.abrir(usuario.token)));
  }
  seleccionarRol(codr: number | null): void {
    this.sesion.seleccionarRol(codr);
  }

  desconectar(): void {
    const token = this.sesion.token;
    this.sesion.cerrar();
    if (token) {
      this.http.post(`${environment.apiUrl}/api/auth/logout`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      }).subscribe({ error: () => { /* Sesión local ya terminada */ } });
    }
  }
}
