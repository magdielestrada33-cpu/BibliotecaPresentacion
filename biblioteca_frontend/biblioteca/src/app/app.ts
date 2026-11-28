import { Component, HostListener } from '@angular/core';
import { Portada } from './features/components/portada/portada';
import { Header } from './shared/components/header/header';
import { MenuPrincipal } from './shared/components/menu-principal/menu-principal';
import { AreaContenidos } from './shared/components/area-contenidos/area-contenidos';
import { Conexion } from './features/components/conexion/conexion';
import { Autenticacion } from './features/components/autenticacion/autenticacion';
import { ConjuntoMenus } from './features/components/conjunto-menus/conjunto-menus';
import { ModificarFoto } from './features/components/modificar-foto/modificar-foto';
import { GestionUsuarios } from './features/components/gestion-usuarios/gestion-usuarios';
import { GestionAreas } from './features/components/gestion-areas/gestion-areas';
import { GestionEditoriales } from './features/components/gestion-editoriales/gestion-editoriales';
import { GestionTipos } from './features/components/gestion-tipos/gestion-tipos';
import { GestionAutores } from './features/components/gestion-autores/gestion-autores';
import { GestionTextos } from './features/components/gestion-textos/gestion-textos';
import { GestionEjemplares } from './features/components/gestion-ejemplares/gestion-ejemplares';
import { GestionPrestamos } from './features/components/gestion-prestamos/gestion-prestamos';
import { GestionDevoluciones } from './features/components/gestion-devoluciones/gestion-devoluciones';
import { GestionConfiguracion } from './features/components/gestion-configuracion/gestion-configuracion';
import { Asignaciones } from './features/components/asignaciones/asignaciones';
import { BusquedaCatalogo } from './features/components/busqueda-catalogo/busqueda-catalogo';
import { UsuarioAutenticado } from './features/model/usuario-autenticado';
import { Rol } from './features/model/rol';
import { Menu } from './features/model/menu';
import { Proceso } from './features/model/proceso';
import { MenuService } from './features/services/menu.service';
import { AuthService } from './features/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    Header,
    Portada,
    MenuPrincipal,
    AreaContenidos,
    Conexion,
    Autenticacion,
    ConjuntoMenus,
    ModificarFoto,
    GestionUsuarios,
    GestionAreas,
    GestionEditoriales,
    GestionTipos,
    GestionAutores,
    GestionTextos,
    GestionEjemplares,
    GestionPrestamos,
    GestionDevoluciones,
    GestionConfiguracion,
    Asignaciones,
    BusquedaCatalogo
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  mostrarConexion = false;
  mostrarAutenticacion = false;
  mostrarModificarFoto = false;
  menuAbierto = window.innerWidth > 900;

  usuario: UsuarioAutenticado | null = null;
  rolActual: Rol | null = null;
  menus: Menu[] = [];
  procesoActual: Proceso | null = null;

  constructor(private readonly menuService: MenuService, private readonly authService: AuthService) {}

  @HostListener('window:resize')
  alCambiarTamano(): void {
    this.menuAbierto = window.innerWidth > 900;
  }

  alternarMenu(): void {
    this.menuAbierto = !this.menuAbierto;
  }

  alternarConexion(): void {
    this.mostrarConexion = !this.mostrarConexion;
    this.mostrarAutenticacion = false;
    this.mostrarModificarFoto = false;
  }

  abrirAutenticacion(): void {
    this.mostrarConexion = false;
    this.mostrarAutenticacion = true;
    this.mostrarModificarFoto = false;
  }

  cancelarAutenticacion(): void {
    this.mostrarAutenticacion = false;
    this.mostrarConexion = true;
  }

  autenticacionCorrecta(usuario: UsuarioAutenticado): void {
    this.usuario = usuario;
    this.rolActual = null;
    this.authService.seleccionarRol(null);
    this.menus = [];
    this.procesoActual = null;
    this.menuAbierto = window.innerWidth > 900;
    this.mostrarAutenticacion = false;
    this.mostrarConexion = false;
    this.mostrarModificarFoto = false;
  }

  seleccionarRol(rol: Rol | null): void {
    this.rolActual = rol;
    this.authService.seleccionarRol(rol?.codr ?? null);
    this.menus = [];
    this.procesoActual = null;

    if (!rol) {
      if (window.innerWidth <= 900) {
        this.menuAbierto = false;
      }
      return;
    }

    if (window.innerWidth > 900) {
      this.menuAbierto = true;
    }

    this.menuService.menusPorRol(rol.codr).subscribe({
      next: (menus) => {
        // Evita que una respuesta tardía reemplace el menú del rol actual.
        if (this.rolActual?.codr !== rol.codr) return;
        // Los enlaces se habilitan únicamente para pantallas realmente implementadas.
        // La autorización definitiva se valida en el backend (rolusu, rolme y mepro).
        const enlacesImplementados = new Set([
          '/usuarios', '/areas', '/editoriales', '/tipos', '/autores',
          '/textos', '/ejemplares', '/prestamos', '/devoluciones',
          '/anular-devoluciones', '/roles', '/menus',
          '/asignar-procesos', '/asignar-menus', '/asignar-roles', '/catalogo'
        ]);
        this.menus = menus
          .map(menu => ({
            ...menu,
            procesos: menu.procesos.filter(proceso => enlacesImplementados.has(proceso.enlace))
          }))
          .filter(menu => menu.procesos.length > 0);
      },
      error: () => {
        if (this.rolActual?.codr === rol.codr) this.menus = [];
      }
    });
  }

  seleccionarProceso(proceso: Proceso): void {
    this.procesoActual = proceso;

    if (window.innerWidth <= 900) {
      this.menuAbierto = false;
    }
  }

  abrirModificarFoto(): void {
    if (!this.usuario) {
      return;
    }

    this.mostrarConexion = false;
    this.mostrarModificarFoto = true;
  }

  cancelarModificarFoto(): void {
    this.mostrarModificarFoto = false;
    this.mostrarConexion = true;
  }

  actualizarFoto(nombreFoto: string): void {
    if (this.usuario) {
      this.usuario = {
        ...this.usuario,
        foto: nombreFoto
      };
    }

    this.mostrarModificarFoto = false;
    this.mostrarConexion = true;
  }

  desconectar(): void {
    this.authService.desconectar();
    this.usuario = null;
    this.rolActual = null;
    this.authService.seleccionarRol(null);
    this.menus = [];
    this.procesoActual = null;
    this.menuAbierto = window.innerWidth > 900;
    this.mostrarConexion = true;
    this.mostrarAutenticacion = false;
    this.mostrarModificarFoto = false;
  }

  get vistaUsuarios(): boolean {
    return this.procesoActual?.enlace === '/usuarios';
  }

  get vistaAreas(): boolean {
    return this.procesoActual?.enlace === '/areas';
  }

  get vistaEditoriales(): boolean {
    return this.procesoActual?.enlace === '/editoriales';
  }

  get vistaTipos(): boolean {
    return this.procesoActual?.enlace === '/tipos';
  }

  get vistaAutores(): boolean {
    return this.procesoActual?.enlace === '/autores';
  }

  get vistaTextos(): boolean { return this.procesoActual?.enlace === '/textos'; }
  get vistaEjemplares(): boolean { return this.procesoActual?.enlace === '/ejemplares'; }
  get vistaPrestamos(): boolean { return this.procesoActual?.enlace === '/prestamos'; }
  get vistaDevoluciones(): boolean { return this.procesoActual?.enlace === '/devoluciones'; }
  get vistaAnularDevoluciones(): boolean { return this.procesoActual?.enlace === '/anular-devoluciones'; }
  get vistaRoles(): boolean { return this.procesoActual?.enlace === '/roles'; }
  get vistaMenus(): boolean { return this.procesoActual?.enlace === '/menus'; }
  get vistaAsignarProcesos(): boolean { return this.procesoActual?.enlace === '/asignar-procesos'; }
  get vistaAsignarMenus(): boolean { return this.procesoActual?.enlace === '/asignar-menus'; }
  get vistaAsignarRoles(): boolean { return this.procesoActual?.enlace === '/asignar-roles'; }
  get vistaInicio(): boolean { return this.procesoActual === null; }
  irInicio(): void { this.procesoActual = null; }
  abrirCatalogo(): void { this.seleccionarProceso({ codp: 0, nombre: 'Buscar Ejemplares', enlace: '/catalogo' }); }
  get vistaCatalogo(): boolean { return this.procesoActual?.enlace === '/catalogo'; }

  get vistaProcesoGenerico(): boolean {
    return this.procesoActual !== null && !this.vistaUsuarios && !this.vistaAreas && !this.vistaEditoriales
      && !this.vistaTipos && !this.vistaAutores && !this.vistaTextos && !this.vistaEjemplares
      && !this.vistaPrestamos && !this.vistaDevoluciones && !this.vistaAnularDevoluciones
      && !this.vistaRoles && !this.vistaMenus && !this.vistaAsignarProcesos && !this.vistaAsignarMenus
      && !this.vistaAsignarRoles && !this.vistaCatalogo;
  }

  get tituloProcesoActual(): string {
    if (!this.procesoActual) {
      return '';
    }

    const nombres: Record<string, string> = {
      'Menus': 'MENÚS',
      'Catalogo': 'CATÁLOGO',
      'Consultar Catalogo': 'CONSULTAR CATÁLOGO',
      'Prestamos': 'PRÉSTAMOS',
      'Configuracion': 'CONFIGURACIÓN'
    };

    const nombre = nombres[this.procesoActual.nombre] ?? this.procesoActual.nombre.toUpperCase();
    return `GESTIÓN ${nombre}`;
  }
}
