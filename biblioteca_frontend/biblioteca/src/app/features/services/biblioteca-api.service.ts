import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Opcion { id: number; nombre: string; estado?: number; }
export interface TipoTexto { codtipo: number; nombre: string; sw: number; estado: number; }
export interface AutorTexto { coda: number; nombre: string; ap: string; am?: string; estado: number; }
export interface TipoDocumento { codtipo: number; docum: string | null; }
export interface Texto {
  codt: number; titulo: string; resumen: string | null; isbn: string | null;
  edicion: number | null; fechapub: string | null; coda: number; code: number;
  area: string; editorial: string; estado: number;
  autores: number[]; tipos: TipoDocumento[];
}
export interface TextoRequest {
  titulo: string; resumen: string; isbn: string; edicion: number | null;
  fechapub: string | null; coda: number; code: number;
  autores: number[]; tipos: TipoDocumento[];
}
export interface Ejemplar { codinv: number; codt: number; titulo: string; disponible: number; estado: number; }
export interface Lector { ci: number; nombre: string; ap: string; am: string; }
export interface PrestamoDetalle { codinv: number; titulo: string; estado: number; disponible: number; }
export interface Prestamo {
  codp: number; ci: number; fecha: string; fini: string; ffin: string;
  tipopres: number; estado: number; persona: string; detalles: PrestamoDetalle[];
}
export interface Devolucion { codd: number; codp: number; fecha: string; estado: number; ci: number;
  nombre: string; ap: string; am: string; detalles: { codinv: number; titulo: string }[]; }
export interface FilaCatalogo { codt: number; titulo: string; resumen: string; isbn: string;
  area: string; editorial: string; autores: string; docum: string | null; }
export interface RegistroSimple { codr?: number; codm?: number; nombre: string; estado: number; }
export interface Respuesta { mensaje: string; [key: string]: string; }

@Injectable({ providedIn: 'root' })
export class BibliotecaApiService {
  private readonly api = environment.urlApi;
  constructor(private readonly http: HttpClient) {}

  listarTextos(): Observable<Texto[]> { return this.http.get<Texto[]>(`${this.api}/textos`); }
  guardarTexto(dato: TextoRequest, id?: number): Observable<Respuesta> {
    return id === undefined ? this.http.post<Respuesta>(`${this.api}/textos`, dato)
      : this.http.put<Respuesta>(`${this.api}/textos/${id}`, dato);
  }
  estadoTexto(id: number, habilitar: boolean): Observable<Respuesta> {
    return this.http.put<Respuesta>(`${this.api}/textos/${id}/${habilitar ? 'habilitar' : 'anular'}`, {});
  }
  subirDocumento(archivo: File): Observable<{ docum: string }> {
    const datos = new FormData(); datos.append('documento', archivo);
    return this.http.post<{ docum: string }>(`${this.api}/textos/documentos`, datos);
  }
  listarAreas(): Observable<{ coda: number; nombre: string; estado: number }[]> {
    return this.http.get<{ coda: number; nombre: string; estado: number }[]>(`${this.api}/areas`);
  }
  listarEditoriales(): Observable<{ code: number; nombre: string; estado: number }[]> {
    return this.http.get<{ code: number; nombre: string; estado: number }[]>(`${this.api}/editoriales`);
  }
  listarTipos(): Observable<TipoTexto[]> { return this.http.get<TipoTexto[]>(`${this.api}/tipos`); }
  listarAutores(): Observable<AutorTexto[]> { return this.http.get<AutorTexto[]>(`${this.api}/autores`); }

  ejemplares(codt = 0): Observable<Ejemplar[]> { return this.http.get<Ejemplar[]>(`${this.api}/ejemplares?codt=${codt}`); }
  libres(): Observable<Ejemplar[]> { return this.http.get<Ejemplar[]>(`${this.api}/ejemplares/libres`); }
  crearEjemplar(codinv: number, codt: number): Observable<Respuesta> {
    return this.http.post<Respuesta>(`${this.api}/ejemplares`, { codinv, codt });
  }
  editarEjemplar(anterior: number, nuevoCodinv: number): Observable<Respuesta> {
    return this.http.put<Respuesta>(`${this.api}/ejemplares/${anterior}`, { nuevoCodinv });
  }
  estadoEjemplar(id: number, habilitar: boolean): Observable<Respuesta> {
    return this.http.put<Respuesta>(`${this.api}/ejemplares/${id}/${habilitar ? 'habilitar' : 'anular'}`, {});
  }

  prestamos(): Observable<Prestamo[]> { return this.http.get<Prestamo[]>(`${this.api}/prestamos`); }
  lectoresActivos(): Observable<Lector[]> { return this.http.get<Lector[]>(`${this.api}/prestamos/lectores`); }
  crearPrestamo(datos: { ci: number; fecha: string; fini: string; ffin: string; tipopres: number; ejemplares: number[] }): Observable<Respuesta> {
    return this.http.post<Respuesta>(`${this.api}/prestamos`, datos);
  }
  anularPrestamo(id: number): Observable<Respuesta> {
    return this.http.put<Respuesta>(`${this.api}/prestamos/${id}/anular`, {});
  }
  devoluciones(): Observable<Devolucion[]> { return this.http.get<Devolucion[]>(`${this.api}/devoluciones`); }
  devolver(codp: number, ejemplares: number[]): Observable<Respuesta> {
    return this.http.post<Respuesta>(`${this.api}/devoluciones`, { codp, ejemplares });
  }
  anularDevolucion(codd: number): Observable<Respuesta> {
    return this.http.put<Respuesta>(`${this.api}/devoluciones/${codd}/anular`, {});
  }

  gestion(tipo: 'roles' | 'menus'): Observable<RegistroSimple[]> {
    return this.http.get<RegistroSimple[]>(`${this.api}/${tipo === 'roles' ? 'roles' : 'gestion-menus'}`);
  }
  guardarGestion(tipo: 'roles' | 'menus', nombre: string, id?: number): Observable<Respuesta> {
    const url = `${this.api}/${tipo === 'roles' ? 'roles' : 'gestion-menus'}`;
    return id === undefined ? this.http.post<Respuesta>(url, { nombre })
      : this.http.put<Respuesta>(`${url}/${id}`, { nombre });
  }
  estadoGestion(tipo: 'roles' | 'menus', id: number, habilitar: boolean): Observable<Respuesta> {
    return this.http.put<Respuesta>(`${this.api}/${tipo === 'roles' ? 'roles' : 'gestion-menus'}/${id}/${habilitar ? 'habilitar' : 'anular'}`, {});
  }
  asignaciones(tipo: string, padre = ''): Observable<{ padres: Record<string, string | number>[]; hijos: Opcion[]; asignados: number[] }> {
    return this.http.get<{ padres: Record<string, string | number>[]; hijos: Opcion[]; asignados: number[] }>(
      `${this.api}/asignaciones/${tipo}?padre=${encodeURIComponent(padre)}`);
  }
  asignar(tipo: string, padre: string, hijo: number, asignado: boolean): Observable<Respuesta> {
    return this.http.put<Respuesta>(`${this.api}/asignaciones/${tipo}`, { padre, hijo, asignado });
  }

  opcionesCatalogo(): Observable<{areas: {coda:number;nombre:string}[]; editoriales:{code:number;nombre:string}[]; tipos:{codtipo:number;nombre:string}[]}> {
    return this.http.get<{areas:{coda:number;nombre:string}[];editoriales:{code:number;nombre:string}[];tipos:{codtipo:number;nombre:string}[]}>(`${this.api}/catalogo/opciones`);
  }
  buscarCatalogo(texto = '', area = 0, editorial = 0, tipo = 0): Observable<FilaCatalogo[]> {
    return this.http.get<FilaCatalogo[]>(`${this.api}/catalogo/buscar?texto=${encodeURIComponent(texto)}&area=${area}&editorial=${editorial}&tipo=${tipo}`);
  }
  documentoUrl(nombre: string): string { return `${this.api}/catalogo/documentos/${encodeURIComponent(nombre)}`; }
  descargarDocumento(nombre: string): Observable<Blob> {
    return this.http.get(this.documentoUrl(nombre), { responseType: 'blob' });
  }
}
