export interface Autor {
  coda: number;
  nombre: string;
  ap: string | null;
  am: string | null;
  genero: string | null;
  estado: number;
}

export interface AutorRequest {
  nombre: string;
  ap: string;
  am: string;
  genero: string;
}
