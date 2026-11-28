import { Rol } from './rol';
import { Menu } from './menu';
import { Proceso } from './proceso';

export interface UsuarioAutenticado {
  login: string;
  nombre: string | null;
  ap: string | null;
  am: string | null;
  foto: string | null;
  roles: Rol[];
  token: string;
  fecha: string;
  cedula: number | null;
  user: string;
  username: string;
  menus: Menu[];
  procesos: Proceso[];
}
