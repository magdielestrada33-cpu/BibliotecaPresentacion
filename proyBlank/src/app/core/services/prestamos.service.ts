import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from './api-config.service';
import { Prestamo } from '../models/biblioteca.model';

/** Nunca recibe CI ni login: el backend identifica al usuario por su token JWT. */
@Injectable({ providedIn: 'root' })
export class PrestamosService {
  constructor(private readonly http: HttpClient, private readonly api: ApiConfigService) {}

  obtenerPrestamos(): Observable<Prestamo[]> {
    return this.http.get<Prestamo[]>(`${this.api.url()}/movil/prestamos`);
  }

  obtenerDetalle(codp: number): Observable<Prestamo> {
    return this.http.get<Prestamo>(`${this.api.url()}/movil/prestamos/${codp}`);
  }
}
