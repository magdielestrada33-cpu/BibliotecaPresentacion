import { environment } from '../../../../environments/environment';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  AccesoRequest,
  GestionUsuario,
  GestionUsuarioRequest
} from '../../model/gestion-usuario';
import { GestionUsuarioService } from '../../services/gestion-usuario.service';
import { ModalMensaje } from '../modal-mensaje/modal-mensaje';

@Component({
  selector: 'app-gestion-usuarios',
  standalone: true,
  imports: [FormsModule, ModalMensaje],
  templateUrl: './gestion-usuarios.html',
  styleUrl: './gestion-usuarios.css'
})
export class GestionUsuarios implements OnInit {
  private mostrarUltimaPaginaAlCargar = false;
  personas: GestionUsuario[] = [];
  cargando = false;

  filtro = '';
  filtroAplicado = '';
  tipoFiltro = 'T';
  estadoFiltro = 'A';
  paginaActual = 1;
  readonly porPagina = 15;

  modoPersona: 'nuevo' | 'editar' | null = null;
  personaEditando: GestionUsuario | null = null;
  formulario: GestionUsuarioRequest = this.formularioVacio();
  fotoArchivo: File | null = null;

  modoAcceso: 'asignar' | 'modificar' | null = null;
  personaAcceso: GestionUsuario | null = null;
  acceso: AccesoRequest = this.accesoVacio();

  personaDetalle: GestionUsuario | null = null;

  confirmacionTitulo = '';
  confirmacionMensaje = '';
  confirmacionAccion = '';
  confirmacionPersona: GestionUsuario | null = null;

  modalTitulo = '';
  modalMensaje = '';

  constructor(private readonly service: GestionUsuarioService) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando = true;
    this.service.listar().subscribe({
      next: (datos) => {
        this.personas = datos;
        this.cargando = false;
        if (this.mostrarUltimaPaginaAlCargar) {
          this.paginaActual = this.totalPaginas;
          this.mostrarUltimaPaginaAlCargar = false;
        } else {
          this.ajustarPagina();
        }
      },
      error: (err) => {
        this.cargando = false;
        this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo cargar la gestión de usuarios');
      }
    });
  }

  aplicarFiltro(): void {
    this.filtroAplicado = this.filtro.trim().toLowerCase();
    this.paginaActual = 1;
  }

  cambiarFiltros(): void {
    this.paginaActual = 1;
  }

  get personasFiltradas(): GestionUsuario[] {
    return this.personas.filter((p) => {
      const nombre = `${p.nombre} ${p.ap ?? ''} ${p.am ?? ''}`.replace(/\s+/g, ' ').trim().toLowerCase();
      const coincideTexto = !this.filtroAplicado || nombre.includes(this.filtroAplicado);
      const coincideTipo = this.tipoFiltro === 'T' || p.tipoper === this.tipoFiltro;
      const coincideEstado = this.estadoFiltro === 'T'
        || (this.estadoFiltro === 'A' && p.estado === 1)
        || (this.estadoFiltro === 'B' && p.estado === 0);
      return coincideTexto && coincideTipo && coincideEstado;
    });
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.personasFiltradas.length / this.porPagina));
  }

  get personasPagina(): GestionUsuario[] {
    const inicio = (this.paginaActual - 1) * this.porPagina;
    return this.personasFiltradas.slice(inicio, inicio + this.porPagina);
  }

  get paginasVisibles(): number[] {
    const maximoVisible = 5;

    if (this.totalPaginas <= maximoVisible) {
      return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
    }

    let inicio = this.paginaActual - 2;

    if (inicio < 1) {
      inicio = 1;
    }

    if (inicio + maximoVisible - 1 > this.totalPaginas) {
      inicio = this.totalPaginas - maximoVisible + 1;
    }

    return Array.from({ length: maximoVisible }, (_, i) => inicio + i);
  }

  irPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  paginaAnterior(): void {
    this.irPagina(this.paginaActual - 1);
  }

  paginaSiguiente(): void {
    this.irPagina(this.paginaActual + 1);
  }

  nuevo(): void {
    this.personaEditando = null;
    this.formulario = this.formularioVacio();
    this.fotoArchivo = null;
    this.modoPersona = 'nuevo';
  }

  editar(persona: GestionUsuario): void {
    this.personaEditando = persona;
    this.formulario = {
      ci: persona.ci,
      nombre: persona.nombre,
      ap: persona.ap ?? '',
      am: persona.am ?? '',
      genero: persona.genero,
      tipoper: persona.tipoper,
      foto: persona.foto,
      telefonos: persona.telefonos.length ? [...persona.telefonos] : ['']
    };
    this.fotoArchivo = null;
    this.modoPersona = 'editar';
  }

  cancelarPersona(): void {
    this.modoPersona = null;
    this.personaEditando = null;
    this.fotoArchivo = null;
  }

  agregarTelefono(): void {
    this.formulario.telefonos.push('');
  }

  quitarTelefono(indice: number): void {
    if (this.formulario.telefonos.length === 1) {
      this.formulario.telefonos[0] = '';
      return;
    }
    this.formulario.telefonos.splice(indice, 1);
  }

  seleccionarFoto(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.fotoArchivo = input.files?.[0] ?? null;
  }

  solicitarGuardarPersona(): void {
    if (!this.formulario.nombre.trim()) {
      this.mostrarMensaje('Validación', 'Ingrese el nombre de la persona');
      return;
    }

    this.confirmacionTitulo = 'Confirmación';
    this.confirmacionMensaje = this.modoPersona === 'nuevo'
      ? '¿Seguro de guardar los datos de la persona?'
      : '¿Seguro de modificar los datos de la persona?';
    this.confirmacionAccion = 'guardar-persona';
  }

  pedirAnular(persona: GestionUsuario): void {
    this.confirmacionTitulo = 'Eliminar datos de persona';
    this.confirmacionMensaje = '¿Seguro de Eliminar Datos de la Persona?';
    this.confirmacionAccion = 'anular';
    this.confirmacionPersona = persona;
  }

  pedirHabilitar(persona: GestionUsuario): void {
    this.confirmacionTitulo = 'Habilitar persona';
    this.confirmacionMensaje = '¿Seguro de Habilitar a la Persona?';
    this.confirmacionAccion = 'habilitar';
    this.confirmacionPersona = persona;
  }

  abrirAcceso(persona: GestionUsuario): void {
    this.personaAcceso = persona;
    this.modoAcceso = persona.tieneAcceso ? 'modificar' : 'asignar';
    this.acceso = {
      login: persona.login ?? '',
      password: '',
      repetirPassword: ''
    };
  }

  cancelarAcceso(): void {
    this.modoAcceso = null;
    this.personaAcceso = null;
    this.acceso = this.accesoVacio();
  }

  solicitarGuardarAcceso(): void {
    if (!this.personaAcceso) return;
    if (!this.acceso.login.trim() || !this.acceso.password || !this.acceso.repetirPassword) {
      this.mostrarMensaje('Validación', 'Complete usuario, password y repetir password');
      return;
    }
    if (this.acceso.password !== this.acceso.repetirPassword) {
      this.mostrarMensaje('Validación', 'Los password no coinciden');
      return;
    }

    this.confirmacionTitulo = 'Confirmación';
    this.confirmacionMensaje = this.modoAcceso === 'asignar'
      ? '¿Seguro de guardar los datos de acceso?'
      : '¿Seguro de modificar el password?';
    this.confirmacionAccion = 'guardar-acceso';
  }

  verDetalle(persona: GestionUsuario): void {
    this.personaDetalle = persona;
  }

  cerrarDetalle(): void {
    this.personaDetalle = null;
  }

  imprimirDetalle(): void {
    if (!this.personaDetalle) return;
    const p = this.personaDetalle;
    const ventana = window.open('', '_blank', 'width=760,height=700');
    if (!ventana) return;
    const telefonos = p.telefonos.length ? p.telefonos.join(', ') : 'Sin teléfonos';
    const seguro = (valor: unknown) => String(valor ?? '').replace(/[&<>"']/g,
      (caracter) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[caracter] ?? caracter));
    ventana.document.write(`<!doctype html><html><head><title>Datos de ${seguro(this.nombreCompleto(p))}</title>
      <style>body{font-family:Arial;padding:32px}h2{margin-bottom:24px}.dato{margin:10px 0}</style></head><body>
      <h2>Datos completos de la persona</h2>
      <div class="dato"><b>Código:</b> ${p.codper}</div>
      <div class="dato"><b>Cédula:</b> ${p.ci ?? 'No registrada'}</div>
      <div class="dato"><b>Nombre:</b> ${seguro(this.nombreCompleto(p))}</div>
      <div class="dato"><b>Género:</b> ${p.genero === 'M' ? 'Masculino' : 'Femenino'}</div>
      <div class="dato"><b>Tipo:</b> ${p.tipoper === 'A' ? 'Administrativo' : 'Público'}</div>
      <div class="dato"><b>Estado:</b> ${p.estado === 1 ? 'Activo' : 'Baja'}</div>
      <div class="dato"><b>Teléfonos:</b> ${seguro(telefonos)}</div>
      <div class="dato"><b>Usuario:</b> ${seguro(p.login ?? 'Sin datos de acceso')}</div>
      </body></html>`);
    ventana.document.close();
    ventana.focus();
    ventana.print();
  }

  confirmar(): void {
    const accion = this.confirmacionAccion;
    this.cerrarConfirmacion();

    if (accion === 'guardar-persona') this.guardarPersona();
    if (accion === 'anular' && this.confirmacionPersona) this.anular(this.confirmacionPersona);
    if (accion === 'habilitar' && this.confirmacionPersona) this.habilitar(this.confirmacionPersona);
    if (accion === 'guardar-acceso') this.guardarAcceso();
  }

  cancelarConfirmacion(): void {
    this.cerrarConfirmacion();
  }

  cerrarMensaje(): void {
    this.modalTitulo = '';
    this.modalMensaje = '';
  }

  fotoUrl(persona: GestionUsuario): string {
    return persona.foto
      ? `${environment.apiUrl}/fotos/${persona.foto}`
      : 'img/foto-default.png';
  }

  nombreCompleto(persona: GestionUsuario): string {
    return `${persona.nombre} ${persona.ap ?? ''} ${persona.am ?? ''}`.replace(/\s+/g, ' ').trim();
  }

  private guardarPersona(): void {
    const solicitud = this.personaEditando
      ? this.service.modificar(this.personaEditando.codper, this.formulario)
      : this.service.crear(this.formulario);

    solicitud.subscribe({
      next: (respuesta) => {
        // El backend entrega el mensaje y la persona (incluido codper para la foto).
        const persona = respuesta.datos;
        if (this.modoPersona === 'nuevo') {
          this.filtro = '';
          this.filtroAplicado = '';
          this.estadoFiltro = 'A';
          this.tipoFiltro = 'T';
          this.mostrarUltimaPaginaAlCargar = true;
        }
        if (this.fotoArchivo) {
          this.service.subirFoto(persona.codper, this.fotoArchivo).subscribe({
            next: () => this.finalizarPersona(respuesta.mensaje),
            error: (err) => {
              this.modoPersona = null;
              this.personaEditando = null;
              this.fotoArchivo = null;
              this.cargar();
              this.mostrarMensaje('Aviso', err.error?.mensaje ?? 'La persona se guardó, pero no se pudo guardar la foto');
            }
          });
        } else {
          this.finalizarPersona(respuesta.mensaje);
        }
      },
      error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo guardar la persona')
    });
  }

  private finalizarPersona(mensaje: string): void {
    this.modoPersona = null;
    this.personaEditando = null;
    this.fotoArchivo = null;
    this.cargar();
    this.mostrarMensaje('Gestión Usuarios', mensaje);
  }

  private anular(persona: GestionUsuario): void {
    this.service.anular(persona.codper).subscribe({
      next: (r) => { this.cargar(); this.mostrarMensaje('Gestión Usuarios', r.mensaje); },
      error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo eliminar la persona')
    });
  }

  private habilitar(persona: GestionUsuario): void {
    this.service.habilitar(persona.codper).subscribe({
      next: (r) => { this.cargar(); this.mostrarMensaje('Gestión Usuarios', r.mensaje); },
      error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo habilitar la persona')
    });
  }

  private guardarAcceso(): void {
    if (!this.personaAcceso) return;
    const codper = this.personaAcceso.codper;
    const solicitud = this.modoAcceso === 'asignar'
      ? this.service.asignarAcceso(codper, this.acceso)
      : this.service.modificarAcceso(codper, {
          password: this.acceso.password,
          repetirPassword: this.acceso.repetirPassword
        });

    solicitud.subscribe({
      next: (r) => {
        this.cancelarAcceso();
        this.cargar();
        this.mostrarMensaje('Datos de acceso', r.mensaje);
      },
      error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudieron guardar los datos de acceso')
    });
  }

  private cerrarConfirmacion(): void {
    this.confirmacionTitulo = '';
    this.confirmacionMensaje = '';
    this.confirmacionAccion = '';
  }

  private mostrarMensaje(titulo: string, mensaje: string): void {
    this.modalTitulo = titulo;
    this.modalMensaje = mensaje;
  }

  private ajustarPagina(): void {
    if (this.paginaActual > this.totalPaginas) this.paginaActual = this.totalPaginas;
  }

  private formularioVacio(): GestionUsuarioRequest {
    return {
      ci: null,
      nombre: '',
      ap: '',
      am: '',
      genero: 'M',
      tipoper: 'A',
      foto: null,
      telefonos: ['']
    };
  }

  private accesoVacio(): AccesoRequest {
    return { login: '', password: '', repetirPassword: '' };
  }
}
