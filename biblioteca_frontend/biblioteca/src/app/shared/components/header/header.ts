import { Component, EventEmitter, Input, Output } from '@angular/core';
import { UsuarioAutenticado } from '../../../features/model/usuario-autenticado';
import { Rol } from '../../../features/model/rol';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {
  @Input() usuario: UsuarioAutenticado | null = null;

  @Output() usuarioClick = new EventEmitter<void>();
  @Output() inicioClick = new EventEmitter<void>();
  @Output() rolSeleccionado = new EventEmitter<Rol | null>();
  @Output() menuClick = new EventEmitter<void>();

  get fechaLiteral(): string { return new Intl.DateTimeFormat('es-BO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date()).toUpperCase(); }

  volverInicio(): void { this.inicioClick.emit(); }

  abrirMenu(): void {
    this.menuClick.emit();
  }

  abrirUsuario(): void {
    this.usuarioClick.emit();
  }

  seleccionarRol(event: Event): void {
    const select = event.target as HTMLSelectElement;

    if (!select.value) {
      this.rolSeleccionado.emit(null);
      return;
    }

    const codr = Number(select.value);
    const rol = this.usuario?.roles.find((item: Rol) => item.codr === codr) ?? null;
    this.rolSeleccionado.emit(rol);
  }
}
