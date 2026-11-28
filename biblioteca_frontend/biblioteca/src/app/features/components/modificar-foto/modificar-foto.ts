import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FotoService } from '../../services/foto.service';

@Component({
  selector: 'app-modificar-foto',
  standalone: true,
  imports: [],
  templateUrl: './modificar-foto.html',
  styleUrl: './modificar-foto.css'
})
export class ModificarFoto {
  @Input() login = '';
  @Output() cancelarClick = new EventEmitter<void>();
  @Output() fotoModificada = new EventEmitter<string>();

  archivo: File | null = null;
  nombreArchivo = '';
  error = '';

  constructor(private readonly fotoService: FotoService) {}

  seleccionarArchivo(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.archivo = input.files?.[0] ?? null;
    this.nombreArchivo = this.archivo?.name ?? '';
    this.error = '';
  }

  modificar(): void {
    if (!this.login || !this.archivo) {
      this.error = 'Seleccione una imagen';
      return;
    }

    this.fotoService.modificarFoto(this.login, this.archivo).subscribe({
      next: (respuesta) => this.fotoModificada.emit(respuesta.foto),
      error: () => this.error = 'No se pudo modificar la foto'
    });
  }

  cancelar(): void {
    this.cancelarClick.emit();
  }
}
