/** Tipos exactos para la API del proyecto bibliotecario. */
export interface LoginResponse {
  login: string;
  nombre: string | null;
  ap: string | null;
  am: string | null;
  token: string;
  user: string;
  username: string;
}

export interface SesionUsuario {
  login: string;
  nombre: string;
  token: string;
}

export interface EjemplarPrestado {
  codinv: number;
  titulo: string;
  /** 1 = pendiente; 0 = devuelto */
  estado: number;
  disponible: number;
}

export interface Prestamo {
  codp: number;
  fecha: string;
  fini: string;
  ffin: string;
  tipopres: number;
  tipo: string;
  /** 1 = activo; 0 = anulado */
  estado: number;
  detalles: EjemplarPrestado[];
}

export interface RespuestaError {
  mensaje?: string;
  message?: string;
  error?: string;
}
