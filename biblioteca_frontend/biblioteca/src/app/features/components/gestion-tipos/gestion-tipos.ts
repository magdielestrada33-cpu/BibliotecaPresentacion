import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Tipo, TipoRequest } from '../../model/tipo';
import { TipoService } from '../../services/tipo.service';
import { ModalMensaje } from '../modal-mensaje/modal-mensaje';

@Component({
  selector: 'app-gestion-tipos',
  standalone: true,
  imports: [FormsModule, ModalMensaje],
  templateUrl: './gestion-tipos.html',
  styleUrl: './gestion-tipos.css'
})
export class GestionTipos implements OnInit {
  private mostrarUltimaPaginaAlCargar = false;
  tipos: Tipo[] = [];
  filtro = '';
  filtroAplicado = '';
  estadoFiltro = 'A';
  paginaActual = 1;
  readonly porPagina = 10;

  modo: 'nuevo' | 'editar' | null = null;
  editando: Tipo | null = null;
  formulario: TipoRequest = { nombre: '', sw: 0 };

  confirmacionAccion = '';
  confirmacionTitulo = '';
  confirmacionMensaje = '';
  objetivo: Tipo | null = null;

  modalTitulo = '';
  modalMensaje = '';

  constructor(private readonly service: TipoService) {}

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.service.listar().subscribe({
      next: (datos) => { this.tipos = datos; if (this.mostrarUltimaPaginaAlCargar) { this.paginaActual = this.totalPaginas; this.mostrarUltimaPaginaAlCargar = false; } else { this.ajustarPagina(); } },
      error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudieron cargar los tipos')
    });
  }

  aplicarFiltro(): void { this.filtroAplicado = this.filtro.trim().toLowerCase(); this.paginaActual = 1; }
  cambiarEstado(): void { this.paginaActual = 1; }

  get filtradas(): Tipo[] {
    return this.tipos.filter((item) => {
      const texto = !this.filtroAplicado || item.nombre.toLowerCase().includes(this.filtroAplicado);
      const estado = this.estadoFiltro === 'T'
        || (this.estadoFiltro === 'A' && item.estado === 1)
        || (this.estadoFiltro === 'B' && item.estado === 0);
      return texto && estado;
    });
  }

  get totalPaginas(): number { return Math.max(1, Math.ceil(this.filtradas.length / this.porPagina)); }
  get pagina(): Tipo[] { const i = (this.paginaActual - 1) * this.porPagina; return this.filtradas.slice(i, i + this.porPagina); }
  get paginasVisibles(): number[] {
    const max = 5;
    if (this.totalPaginas <= max) return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
    let inicio = Math.max(1, this.paginaActual - 2);
    if (inicio + max - 1 > this.totalPaginas) inicio = this.totalPaginas - max + 1;
    return Array.from({ length: max }, (_, i) => inicio + i);
  }
  irPagina(n: number): void { if (n >= 1 && n <= this.totalPaginas) this.paginaActual = n; }

  nuevo(): void { this.modo = 'nuevo'; this.editando = null; this.formulario = { nombre: '', sw: 0 }; }
  editar(item: Tipo): void { this.modo = 'editar'; this.editando = item; this.formulario = { nombre: item.nombre, sw: item.sw }; }
  cancelarFormulario(): void { this.modo = null; this.editando = null; }

  solicitarGuardar(): void {
    if (!this.formulario.nombre.trim()) { this.mostrarMensaje('Validación', 'Ingrese el nombre del tipo'); return; }
    this.confirmacionTitulo = 'Confirmación';
    this.confirmacionMensaje = this.modo === 'nuevo' ? '¿Seguro de guardar los datos del tipo?' : '¿Seguro de modificar los datos del tipo?';
    this.confirmacionAccion = 'guardar';
  }

  pedirAnular(item: Tipo): void { this.objetivo = item; this.confirmacionTitulo = 'Eliminar tipo'; this.confirmacionMensaje = '¿Seguro de Eliminar el Tipo?'; this.confirmacionAccion = 'anular'; }
  pedirHabilitar(item: Tipo): void { this.objetivo = item; this.confirmacionTitulo = 'Habilitar tipo'; this.confirmacionMensaje = '¿Seguro de Habilitar el Tipo?'; this.confirmacionAccion = 'habilitar'; }

  confirmar(): void {
    const accion = this.confirmacionAccion;
    this.confirmacionAccion = '';
    if (accion === 'guardar') this.guardar();
    if (accion === 'anular' && this.objetivo) this.anular(this.objetivo);
    if (accion === 'habilitar' && this.objetivo) this.habilitar(this.objetivo);
  }
  cancelarConfirmacion(): void { this.confirmacionAccion = ''; this.objetivo = null; }
  cerrarMensaje(): void { this.modalTitulo = ''; this.modalMensaje = ''; }

  private guardar(): void {
    const peticion = this.editando ? this.service.modificar(this.editando.codtipo, this.formulario) : this.service.crear(this.formulario);
    peticion.subscribe({
      next: (respuesta) => { const m = respuesta.mensaje; const fueNuevo = this.modo === 'nuevo'; this.modo = null; this.editando = null; if (fueNuevo) this.prepararListadoNuevo(); this.cargar(); this.mostrarMensaje('Correcto', m); },
      error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo guardar el tipo')
    });
  }
  private anular(item: Tipo): void { this.service.anular(item.codtipo).subscribe({ next: (r) => { this.objetivo = null; this.cargar(); this.mostrarMensaje('Correcto', r.mensaje); }, error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo eliminar el tipo') }); }
  private habilitar(item: Tipo): void { this.service.habilitar(item.codtipo).subscribe({ next: (r) => { this.objetivo = null; this.cargar(); this.mostrarMensaje('Correcto', r.mensaje); }, error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo habilitar el tipo') }); }
  private prepararListadoNuevo(): void {
    this.filtro = '';
    this.filtroAplicado = '';
    this.estadoFiltro = 'A';
    this.paginaActual = 1;
    this.mostrarUltimaPaginaAlCargar = true;
  }
  private ajustarPagina(): void { if (this.paginaActual > this.totalPaginas) this.paginaActual = this.totalPaginas; }
  private mostrarMensaje(titulo: string, mensaje: string): void { this.modalTitulo = titulo; this.modalMensaje = mensaje; }
}
