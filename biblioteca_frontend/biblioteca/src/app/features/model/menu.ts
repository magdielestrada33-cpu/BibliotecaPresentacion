import { Proceso } from './proceso';

export interface Menu {
  codm: number;
  nombre: string;
  procesos: Proceso[];
}
