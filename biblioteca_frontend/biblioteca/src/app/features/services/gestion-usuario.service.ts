import { environment } from '../../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RespuestaOperacion } from '../model/respuesta-operacion';

import {
  AccesoRequest,
  GestionUsuario,
  GestionUsuarioRequest,
  ModificarAccesoRequest
} from '../model/gestion-usuario';

@Injectable({ providedIn: 'root' })
export class GestionUsuarioService {
  private readonly url = `${environment.apiUrl}/api/gestion-usuarios`;

  constructor(private readonly http: HttpClient) {}

  listar(): Observable<GestionUsuario[]> {
    return this.http.get<GestionUsuario[]>(this.url);
  }

  crear(datos: GestionUsuarioRequest): Observable<RespuestaOperacion<GestionUsuario>> {
    return this.http.post<RespuestaOperacion<GestionUsuario>>(this.url, datos);
  }

  modificar(codper: number, datos: GestionUsuarioRequest): Observable<RespuestaOperacion<GestionUsuario>> {
    return this.http.put<RespuestaOperacion<GestionUsuario>>(`${this.url}/${codper}`, datos);
  }

  anular(codper: number): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(`${this.url}/${codper}/anular`, {});
  }

  habilitar(codper: number): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(`${this.url}/${codper}/habilitar`, {});
  }

  asignarAcceso(codper: number, datos: AccesoRequest): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(`${this.url}/${codper}/acceso`, datos);
  }

  modificarAcceso(codper: number, datos: ModificarAccesoRequest): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(`${this.url}/${codper}/acceso`, datos);
  }

  subirFoto(codper: number, archivo: File): Observable<{ foto: string }> {
    const form = new FormData();
    form.append('foto', archivo);
    return this.http.put<{ foto: string }>(`${this.url}/${codper}/foto`, form);
  }
}
