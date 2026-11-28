import { environment } from '../../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Autor, AutorRequest } from '../model/autor';
import { RespuestaOperacion } from '../model/respuesta-operacion';

@Injectable({ providedIn: 'root' })
export class AutorService {
  private readonly url = `${environment.apiUrl}/api/autores`;

  constructor(private readonly http: HttpClient) {}

  listar(): Observable<Autor[]> { return this.http.get<Autor[]>(this.url); }
  validar(datos: AutorRequest): Observable<void> { return this.http.post<void>(`${this.url}/validar`, datos); }
  crear(datos: AutorRequest): Observable<RespuestaOperacion<Autor>> { return this.http.post<RespuestaOperacion<Autor>>(this.url, datos); }
  modificar(coda: number, datos: AutorRequest): Observable<RespuestaOperacion<Autor>> { return this.http.put<RespuestaOperacion<Autor>>(`${this.url}/${coda}`, datos); }
  anular(coda: number): Observable<{ mensaje: string }> { return this.http.put<{ mensaje: string }>(`${this.url}/${coda}/anular`, {}); }
  habilitar(coda: number): Observable<{ mensaje: string }> { return this.http.put<{ mensaje: string }>(`${this.url}/${coda}/habilitar`, {}); }
}
