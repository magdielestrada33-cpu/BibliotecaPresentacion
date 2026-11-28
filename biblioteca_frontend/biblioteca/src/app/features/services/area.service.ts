import { environment } from '../../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Area, AreaRequest } from '../model/area';
import { RespuestaOperacion } from '../model/respuesta-operacion';

@Injectable({ providedIn: 'root' })
export class AreaService {
  private readonly url = `${environment.apiUrl}/api/areas`;

  constructor(private readonly http: HttpClient) {}

  listar(): Observable<Area[]> { return this.http.get<Area[]>(this.url); }
  crear(datos: AreaRequest): Observable<RespuestaOperacion<Area>> { return this.http.post<RespuestaOperacion<Area>>(this.url, datos); }
  modificar(coda: number, datos: AreaRequest): Observable<RespuestaOperacion<Area>> { return this.http.put<RespuestaOperacion<Area>>(`${this.url}/${coda}`, datos); }
  anular(coda: number): Observable<{ mensaje: string }> { return this.http.put<{ mensaje: string }>(`${this.url}/${coda}/anular`, {}); }
  habilitar(coda: number): Observable<{ mensaje: string }> { return this.http.put<{ mensaje: string }>(`${this.url}/${coda}/habilitar`, {}); }
}
