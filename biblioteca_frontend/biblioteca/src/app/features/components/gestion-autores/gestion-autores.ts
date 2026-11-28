import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Autor, AutorRequest } from '../../model/autor';
import { AutorService } from '../../services/autor.service';
import { ModalMensaje } from '../modal-mensaje/modal-mensaje';

@Component({
  selector: 'app-gestion-autores',
  standalone: true,
  imports: [FormsModule, ModalMensaje],
  templateUrl: './gestion-autores.html',
  styleUrl: './gestion-autores.css'
})
export class GestionAutores implements OnInit {
  private mostrarUltimaPaginaAlCargar = false;
  autores: Autor[] = [];
  filtro = '';
  filtroAplicado = '';
  estadoFiltro = 'A';
  paginaActual = 1;
  readonly porPagina = 15;

  modo: 'nuevo' | 'editar' | null = null;
  editando: Autor | null = null;
  formulario: AutorRequest = this.formularioVacio();
  detalle: Autor | null = null;

  confirmacionAccion = '';
  confirmacionTitulo = '';
  confirmacionMensaje = '';
  objetivo: Autor | null = null;

  modalTitulo = '';
  modalMensaje = '';

  constructor(private readonly service: AutorService) {}

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.service.listar().subscribe({
      next: (datos) => { this.autores = datos; if (this.mostrarUltimaPaginaAlCargar) { this.paginaActual = this.totalPaginas; this.mostrarUltimaPaginaAlCargar = false; } else { this.ajustarPagina(); } },
      error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudieron cargar los autores')
    });
  }

  aplicarFiltro(): void { this.filtroAplicado = this.filtro.trim().toLowerCase(); this.paginaActual = 1; }
  cambiarEstado(): void { this.paginaActual = 1; }

  get filtrados(): Autor[] {
    return this.autores.filter((item) => {
      const nombre = this.nombreCompleto(item).toLowerCase();
      const texto = !this.filtroAplicado || nombre.includes(this.filtroAplicado);
      const estado = this.estadoFiltro === 'T'
        || (this.estadoFiltro === 'A' && item.estado === 1)
        || (this.estadoFiltro === 'B' && item.estado === 0);
      return texto && estado;
    });
  }

  get totalPaginas(): number { return Math.max(1, Math.ceil(this.filtrados.length / this.porPagina)); }
  get pagina(): Autor[] { const i = (this.paginaActual - 1) * this.porPagina; return this.filtrados.slice(i, i + this.porPagina); }
  get paginasVisibles(): number[] {
    const max = 5;
    if (this.totalPaginas <= max) return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
    let inicio = Math.max(1, this.paginaActual - 2);
    if (inicio + max - 1 > this.totalPaginas) inicio = this.totalPaginas - max + 1;
    return Array.from({ length: max }, (_, i) => inicio + i);
  }
  irPagina(n: number): void { if (n >= 1 && n <= this.totalPaginas) this.paginaActual = n; }

  nuevo(): void { this.modo = 'nuevo'; this.editando = null; this.formulario = this.formularioVacio(); }
  editar(item: Autor): void {
    this.modo = 'editar';
    this.editando = item;
    this.formulario = { nombre: item.nombre, ap: item.ap ?? '', am: item.am ?? '', genero: item.genero ?? '' };
  }
  cancelarFormulario(): void { this.modo = null; this.editando = null; }

  solicitarGuardar(): void {
    if (!this.formulario.nombre.trim()) { this.mostrarMensaje('Validación', 'Ingrese el nombre del autor'); return; }

    this.service.validar(this.formulario).subscribe({
      next: () => {
        this.confirmacionTitulo = 'Confirmación';
        this.confirmacionMensaje = this.modo === 'nuevo'
          ? '¿Seguro de guardar los datos del autor?'
          : '¿Seguro de modificar los datos del autor?';
        this.confirmacionAccion = 'guardar';
      },
      error: (err) => this.mostrarMensaje(
        'Error',
        err.error?.mensaje ?? 'No se pudieron validar los datos del autor'
      )
    });
  }

  pedirAnular(item: Autor): void { this.objetivo = item; this.confirmacionTitulo = 'Eliminar autor'; this.confirmacionMensaje = '¿Seguro de Eliminar el Autor?'; this.confirmacionAccion = 'anular'; }
  pedirHabilitar(item: Autor): void { this.objetivo = item; this.confirmacionTitulo = 'Habilitar autor'; this.confirmacionMensaje = '¿Seguro de Habilitar al Autor?'; this.confirmacionAccion = 'habilitar'; }

  verDetalle(item: Autor): void { this.detalle = item; }
  cerrarDetalle(): void { this.detalle = null; }

  imprimirDetalle(): void {
    if (!this.detalle) return;
    const a = this.detalle;
    const ventana = window.open('', '_blank', 'width=720,height=620');
    if (!ventana) return;
    const nombreSeguro = this.nombreCompleto(a).replace(/[&<>"']/g,
      (caracter) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[caracter] ?? caracter));
    ventana.document.write(`<!doctype html><html><head><title>Autor ${nombreSeguro}</title><style>body{font-family:Arial;padding:32px}.dato{margin:12px 0}</style></head><body><h2>Datos completos del Autor</h2><div class="dato"><b>Código:</b> ${a.coda}</div><div class="dato"><b>Nombre:</b> ${nombreSeguro}</div><div class="dato"><b>Género:</b> ${a.genero === 'M' ? 'Masculino' : a.genero === 'F' ? 'Femenino' : 'No registrado'}</div><div class="dato"><b>Estado:</b> ${a.estado === 1 ? 'Activo' : 'Baja'}</div></body></html>`);
    ventana.document.close();
    ventana.focus();
    ventana.print();
  }

  confirmar(): void {
    const accion = this.confirmacionAccion;
    this.confirmacionAccion = '';
    if (accion === 'guardar') this.guardar();
    if (accion === 'anular' && this.objetivo) this.anular(this.objetivo);
    if (accion === 'habilitar' && this.objetivo) this.habilitar(this.objetivo);
  }
  cancelarConfirmacion(): void { this.confirmacionAccion = ''; this.objetivo = null; }
  cerrarMensaje(): void { this.modalTitulo = ''; this.modalMensaje = ''; }

  nombreCompleto(item: Autor): string {
    return `${item.nombre} ${item.ap ?? ''} ${item.am ?? ''}`.replace(/\s+/g, ' ').trim();
  }

  private guardar(): void {
    const peticion = this.editando ? this.service.modificar(this.editando.coda, this.formulario) : this.service.crear(this.formulario);
    peticion.subscribe({
      next: (respuesta) => { const m = respuesta.mensaje; const fueNuevo = this.modo === 'nuevo'; this.modo = null; this.editando = null; if (fueNuevo) this.prepararListadoNuevo(); this.cargar(); this.mostrarMensaje('Correcto', m); },
      error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo guardar el autor')
    });
  }
  private anular(item: Autor): void { this.service.anular(item.coda).subscribe({ next: (r) => { this.objetivo = null; this.cargar(); this.mostrarMensaje('Correcto', r.mensaje); }, error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo eliminar el autor') }); }
  private habilitar(item: Autor): void { this.service.habilitar(item.coda).subscribe({ next: (r) => { this.objetivo = null; this.cargar(); this.mostrarMensaje('Correcto', r.mensaje); }, error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo habilitar el autor') }); }
  private prepararListadoNuevo(): void {
    this.filtro = '';
    this.filtroAplicado = '';
    this.estadoFiltro = 'A';
    this.paginaActual = 1;
    this.mostrarUltimaPaginaAlCargar = true;
  }
  private ajustarPagina(): void { if (this.paginaActual > this.totalPaginas) this.paginaActual = this.totalPaginas; }
  private mostrarMensaje(titulo: string, mensaje: string): void { this.modalTitulo = titulo; this.modalMensaje = mensaje; }
  private formularioVacio(): AutorRequest { return { nombre: '', ap: '', am: '', genero: '' }; }
}
