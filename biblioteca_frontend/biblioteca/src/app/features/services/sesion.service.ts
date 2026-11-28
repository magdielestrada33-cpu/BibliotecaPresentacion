import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SesionService {
  token: string | null = null;
  rolActivo: number | null = null;

  abrir(token: string): void {
    this.token = token;
    this.rolActivo = null;
  }

  seleccionarRol(rol: number | null): void {
    this.rolActivo = rol;
  }

  cerrar(): void {
    this.token = null;
    this.rolActivo = null;
  }
}
