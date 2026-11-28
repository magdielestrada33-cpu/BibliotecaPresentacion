import { environment } from '../../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Menu } from '../model/menu';

@Injectable({ providedIn: 'root' })
export class MenuService {
  private readonly url = `${environment.apiUrl}/api/menus`;

  constructor(private readonly http: HttpClient) {}

  menusPorRol(codr: number): Observable<Menu[]> {
    return this.http.get<Menu[]>(`${this.url}/rol/${codr}`);
  }
}
