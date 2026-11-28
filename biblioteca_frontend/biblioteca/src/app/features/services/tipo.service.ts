import { environment } from '../../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Tipo, TipoRequest } from '../model/tipo';
import { RespuestaOperacion } from '../model/respuesta-operacion';

@Injectable({ providedIn: 'root' })
export class TipoService {
  private readonly url = `${environment.apiUrl}/api/tipos`;

  constructor(private readonly http: HttpClient) {}

  listar(): Observable<Tipo[]> { return this.http.get<Tipo[]>(this.url); }
  crear(datos: TipoRequest): Observable<RespuestaOperacion<Tipo>> { return this.http.post<RespuestaOperacion<Tipo>>(this.url, datos); }
  modificar(codtipo: number, datos: TipoRequest): Observable<RespuestaOperacion<Tipo>> { return this.http.put<RespuestaOperacion<Tipo>>(`${this.url}/${codtipo}`, datos); }
  anular(codtipo: number): Observable<{ mensaje: string }> { return this.http.put<{ mensaje: string }>(`${this.url}/${codtipo}/anular`, {}); }
  habilitar(codtipo: number): Observable<{ mensaje: string }> { return this.http.put<{ mensaje: string }>(`${this.url}/${codtipo}/habilitar`, {}); }
}
