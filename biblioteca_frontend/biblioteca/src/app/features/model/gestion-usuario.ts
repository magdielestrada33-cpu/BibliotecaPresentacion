export interface GestionUsuario {
  codper: number;
  ci: number | null;
  nombre: string;
  ap: string | null;
  am: string | null;
  genero: string;
  estado: number;
  tipoper: string;
  foto: string | null;
  telefonos: string[];
  tieneAcceso: boolean;
  login: string | null;
}

export interface GestionUsuarioRequest {
  ci: number | null;
  nombre: string;
  ap: string;
  am: string;
  genero: string;
  tipoper: string;
  foto: string | null;
  telefonos: string[];
}

export interface AccesoRequest {
  login: string;
  password: string;
  repetirPassword: string;
}

export interface ModificarAccesoRequest {
  password: string;
  repetirPassword: string;
}
