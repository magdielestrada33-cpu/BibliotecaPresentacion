import { environment } from '../../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FotoResponse } from '../model/foto-response';

@Injectable({ providedIn: 'root' })
export class FotoService {
  private readonly url = `${environment.apiUrl}/api/fotos`;

  constructor(private readonly http: HttpClient) {}

  modificarFoto(login: string, archivo: File): Observable<FotoResponse> {
    const datos = new FormData();
    datos.append('foto', archivo);
    return this.http.put<FotoResponse>(`${this.url}/${login}`, datos);
  }
}
