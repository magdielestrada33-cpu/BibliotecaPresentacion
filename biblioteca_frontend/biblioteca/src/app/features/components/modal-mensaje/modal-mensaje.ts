import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-modal-mensaje',
  standalone: true,
  imports: [],
  templateUrl: './modal-mensaje.html',
  styleUrl: './modal-mensaje.css'
})
export class ModalMensaje {
  @Input() titulo = 'Mensaje';
  @Input() mensaje = '';
  @Input() confirmar = false;

  @Output() aceptarClick = new EventEmitter<void>();
  @Output() cancelarClick = new EventEmitter<void>();

  aceptar(): void {
    this.aceptarClick.emit();
  }

  cancelar(): void {
    this.cancelarClick.emit();
  }
}
