import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Editorial, EditorialRequest } from '../../model/editorial';
import { EditorialService } from '../../services/editorial.service';
import { ModalMensaje } from '../modal-mensaje/modal-mensaje';

@Component({
  selector: 'app-gestion-editoriales',
  standalone: true,
  imports: [FormsModule, ModalMensaje],
  templateUrl: './gestion-editoriales.html',
  styleUrl: './gestion-editoriales.css'
})
export class GestionEditoriales implements OnInit {
  private mostrarUltimaPaginaAlCargar = false;
  editoriales: Editorial[] = [];
  filtro = '';
  filtroAplicado = '';
  estadoFiltro = 'A';
  paginaActual = 1;
  readonly porPagina = 10;

  modo: 'nuevo' | 'editar' | null = null;
  editando: Editorial | null = null;
  formulario: EditorialRequest = { nombre: '' };

  confirmacionAccion = '';
  confirmacionTitulo = '';
  confirmacionMensaje = '';
  objetivo: Editorial | null = null;

  modalTitulo = '';
  modalMensaje = '';

  constructor(private readonly service: EditorialService) {}

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.service.listar().subscribe({
      next: (datos) => { this.editoriales = datos; if (this.mostrarUltimaPaginaAlCargar) { this.paginaActual = this.totalPaginas; this.mostrarUltimaPaginaAlCargar = false; } else { this.ajustarPagina(); } },
      error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudieron cargar las editoriales')
    });
  }

  aplicarFiltro(): void { this.filtroAplicado = this.filtro.trim().toLowerCase(); this.paginaActual = 1; }
  cambiarEstado(): void { this.paginaActual = 1; }

  get filtradas(): Editorial[] {
    return this.editoriales.filter((item) => {
      const texto = !this.filtroAplicado || item.nombre.toLowerCase().includes(this.filtroAplicado);
      const estado = this.estadoFiltro === 'T'
        || (this.estadoFiltro === 'A' && item.estado === 1)
        || (this.estadoFiltro === 'B' && item.estado === 0);
      return texto && estado;
    });
  }

  get totalPaginas(): number { return Math.max(1, Math.ceil(this.filtradas.length / this.porPagina)); }
  get pagina(): Editorial[] { const i = (this.paginaActual - 1) * this.porPagina; return this.filtradas.slice(i, i + this.porPagina); }
  get paginasVisibles(): number[] {
    const max = 5;
    if (this.totalPaginas <= max) return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
    let inicio = Math.max(1, this.paginaActual - 2);
    if (inicio + max - 1 > this.totalPaginas) inicio = this.totalPaginas - max + 1;
    return Array.from({ length: max }, (_, i) => inicio + i);
  }
  irPagina(n: number): void { if (n >= 1 && n <= this.totalPaginas) this.paginaActual = n; }

  nuevo(): void { this.modo = 'nuevo'; this.editando = null; this.formulario = { nombre: '' }; }
  editar(item: Editorial): void { this.modo = 'editar'; this.editando = item; this.formulario = { nombre: item.nombre }; }
  cancelarFormulario(): void { this.modo = null; this.editando = null; }

  solicitarGuardar(): void {
    if (!this.formulario.nombre.trim()) { this.mostrarMensaje('Validación', 'Ingrese el nombre de la editorial'); return; }
    this.confirmacionTitulo = 'Confirmación';
    this.confirmacionMensaje = this.modo === 'nuevo' ? '¿Seguro de guardar los datos de la editorial?' : '¿Seguro de modificar los datos de la editorial?';
    this.confirmacionAccion = 'guardar';
  }

  pedirAnular(item: Editorial): void { this.objetivo = item; this.confirmacionTitulo = 'Eliminar editorial'; this.confirmacionMensaje = '¿Seguro de Eliminar la Editorial?'; this.confirmacionAccion = 'anular'; }
  pedirHabilitar(item: Editorial): void { this.objetivo = item; this.confirmacionTitulo = 'Habilitar editorial'; this.confirmacionMensaje = '¿Seguro de Habilitar la Editorial?'; this.confirmacionAccion = 'habilitar'; }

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
    const peticion = this.editando ? this.service.modificar(this.editando.code, this.formulario) : this.service.crear(this.formulario);
    peticion.subscribe({
      next: (respuesta) => { const m = respuesta.mensaje; const fueNuevo = this.modo === 'nuevo'; this.modo = null; this.editando = null; if (fueNuevo) this.prepararListadoNuevo(); this.cargar(); this.mostrarMensaje('Correcto', m); },
      error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo guardar la editorial')
    });
  }
  private anular(item: Editorial): void { this.service.anular(item.code).subscribe({ next: (r) => { this.objetivo = null; this.cargar(); this.mostrarMensaje('Correcto', r.mensaje); }, error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo eliminar la editorial') }); }
  private habilitar(item: Editorial): void { this.service.habilitar(item.code).subscribe({ next: (r) => { this.objetivo = null; this.cargar(); this.mostrarMensaje('Correcto', r.mensaje); }, error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo habilitar la editorial') }); }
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
