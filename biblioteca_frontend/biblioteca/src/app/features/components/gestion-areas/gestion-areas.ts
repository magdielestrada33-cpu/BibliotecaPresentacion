import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Area, AreaRequest } from '../../model/area';
import { AreaService } from '../../services/area.service';
import { ModalMensaje } from '../modal-mensaje/modal-mensaje';

@Component({
  selector: 'app-gestion-areas',
  standalone: true,
  imports: [FormsModule, ModalMensaje],
  templateUrl: './gestion-areas.html',
  styleUrl: './gestion-areas.css'
})
export class GestionAreas implements OnInit {
  private mostrarUltimaPaginaAlCargar = false;
  areas: Area[] = [];
  filtro = '';
  filtroAplicado = '';
  estadoFiltro = 'A';
  paginaActual = 1;
  readonly porPagina = 10;

  modo: 'nuevo' | 'editar' | null = null;
  editando: Area | null = null;
  formulario: AreaRequest = { nombre: '' };

  confirmacionAccion = '';
  confirmacionTitulo = '';
  confirmacionMensaje = '';
  objetivo: Area | null = null;

  modalTitulo = '';
  modalMensaje = '';

  constructor(private readonly service: AreaService) {}

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.service.listar().subscribe({
      next: (datos) => { this.areas = datos; if (this.mostrarUltimaPaginaAlCargar) { this.paginaActual = this.totalPaginas; this.mostrarUltimaPaginaAlCargar = false; } else { this.ajustarPagina(); } },
      error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudieron cargar las áreas')
    });
  }

  aplicarFiltro(): void {
    this.filtroAplicado = this.filtro.trim().toLowerCase();
    this.paginaActual = 1;
  }

  cambiarEstado(): void { this.paginaActual = 1; }

  get filtradas(): Area[] {
    return this.areas.filter((area) => {
      const texto = !this.filtroAplicado || area.nombre.toLowerCase().includes(this.filtroAplicado);
      const estado = this.estadoFiltro === 'T'
        || (this.estadoFiltro === 'A' && area.estado === 1)
        || (this.estadoFiltro === 'B' && area.estado === 0);
      return texto && estado;
    });
  }

  get totalPaginas(): number { return Math.max(1, Math.ceil(this.filtradas.length / this.porPagina)); }

  get pagina(): Area[] {
    const inicio = (this.paginaActual - 1) * this.porPagina;
    return this.filtradas.slice(inicio, inicio + this.porPagina);
  }

  get paginasVisibles(): number[] {
    const max = 5;
    if (this.totalPaginas <= max) return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
    let inicio = Math.max(1, this.paginaActual - 2);
    if (inicio + max - 1 > this.totalPaginas) inicio = this.totalPaginas - max + 1;
    return Array.from({ length: max }, (_, i) => inicio + i);
  }

  irPagina(numero: number): void {
    if (numero >= 1 && numero <= this.totalPaginas) this.paginaActual = numero;
  }

  nuevo(): void {
    this.modo = 'nuevo';
    this.editando = null;
    this.formulario = { nombre: '' };
  }

  editar(area: Area): void {
    this.modo = 'editar';
    this.editando = area;
    this.formulario = { nombre: area.nombre };
  }

  cancelarFormulario(): void {
    this.modo = null;
    this.editando = null;
  }

  solicitarGuardar(): void {
    if (!this.formulario.nombre.trim()) {
      this.mostrarMensaje('Validación', 'Ingrese el nombre del área');
      return;
    }
    this.confirmacionTitulo = 'Confirmación';
    this.confirmacionMensaje = this.modo === 'nuevo'
      ? '¿Seguro de guardar los datos del área?'
      : '¿Seguro de modificar los datos del área?';
    this.confirmacionAccion = 'guardar';
  }

  pedirAnular(area: Area): void {
    this.objetivo = area;
    this.confirmacionTitulo = 'Eliminar área';
    this.confirmacionMensaje = '¿Seguro de Eliminar el Área?';
    this.confirmacionAccion = 'anular';
  }

  pedirHabilitar(area: Area): void {
    this.objetivo = area;
    this.confirmacionTitulo = 'Habilitar área';
    this.confirmacionMensaje = '¿Seguro de Habilitar el Área?';
    this.confirmacionAccion = 'habilitar';
  }

  confirmar(): void {
    const accion = this.confirmacionAccion;
    this.confirmacionAccion = '';
    if (accion === 'guardar') this.guardar();
    if (accion === 'anular' && this.objetivo) this.anular(this.objetivo);
    if (accion === 'habilitar' && this.objetivo) this.habilitar(this.objetivo);
  }

  cancelarConfirmacion(): void {
    this.confirmacionAccion = '';
    this.objetivo = null;
  }

  cerrarMensaje(): void { this.modalTitulo = ''; this.modalMensaje = ''; }

  private guardar(): void {
    const peticion = this.editando
      ? this.service.modificar(this.editando.coda, this.formulario)
      : this.service.crear(this.formulario);

    peticion.subscribe({
      next: (respuesta) => {
        // Spring Boot define el texto; Angular solo lo presenta.
        const mensaje = respuesta.mensaje;
        const fueNuevo = this.modo === 'nuevo';
        this.modo = null;
        this.editando = null;
        if (fueNuevo) this.prepararListadoNuevo();
        this.cargar();
        this.mostrarMensaje('Correcto', mensaje);
      },
      error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo guardar el área')
    });
  }

  private anular(area: Area): void {
    this.service.anular(area.coda).subscribe({
      next: (r) => { this.objetivo = null; this.cargar(); this.mostrarMensaje('Correcto', r.mensaje); },
      error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo eliminar el área')
    });
  }

  private habilitar(area: Area): void {
    this.service.habilitar(area.coda).subscribe({
      next: (r) => { this.objetivo = null; this.cargar(); this.mostrarMensaje('Correcto', r.mensaje); },
      error: (err) => this.mostrarMensaje('Error', err.error?.mensaje ?? 'No se pudo habilitar el área')
    });
  }

  private prepararListadoNuevo(): void {
    this.filtro = '';
    this.filtroAplicado = '';
    this.estadoFiltro = 'A';
    this.paginaActual = 1;
    this.mostrarUltimaPaginaAlCargar = true;
  }

  private ajustarPagina(): void {
    if (this.paginaActual > this.totalPaginas) this.paginaActual = this.totalPaginas;
  }

  private mostrarMensaje(titulo: string, mensaje: string): void {
    this.modalTitulo = titulo;
    this.modalMensaje = mensaje;
  }
}
