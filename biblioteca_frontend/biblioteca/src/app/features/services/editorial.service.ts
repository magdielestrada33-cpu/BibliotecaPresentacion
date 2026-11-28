import { environment } from '../../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Editorial, EditorialRequest } from '../model/editorial';
import { RespuestaOperacion } from '../model/respuesta-operacion';

@Injectable({ providedIn: 'root' })
export class EditorialService {
  private readonly url = `${environment.apiUrl}/api/editoriales`;

  constructor(private readonly http: HttpClient) {}

  listar(): Observable<Editorial[]> { return this.http.get<Editorial[]>(this.url); }
  crear(datos: EditorialRequest): Observable<RespuestaOperacion<Editorial>> { return this.http.post<RespuestaOperacion<Editorial>>(this.url, datos); }
  modificar(code: number, datos: EditorialRequest): Observable<RespuestaOperacion<Editorial>> { return this.http.put<RespuestaOperacion<Editorial>>(`${this.url}/${code}`, datos); }
  anular(code: number): Observable<{ mensaje: string }> { return this.http.put<{ mensaje: string }>(`${this.url}/${code}/anular`, {}); }
  habilitar(code: number): Observable<{ mensaje: string }> { return this.http.put<{ mensaje: string }>(`${this.url}/${code}/habilitar`, {}); }
}
