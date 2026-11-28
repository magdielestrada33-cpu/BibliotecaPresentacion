import { environment } from '../../../../environments/environment';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { UsuarioAutenticado } from '../../model/usuario-autenticado';

@Component({
  selector: 'app-conexion',
  standalone: true,
  imports: [],
  templateUrl: './conexion.html',
  styleUrl: './conexion.css'
})
export class Conexion {
  @Input() usuario: UsuarioAutenticado | null = null;

  @Output() conectarClick = new EventEmitter<void>();
  @Output() desconectarClick = new EventEmitter<void>();
  @Output() cambiarFotoClick = new EventEmitter<void>();

  conectar(): void {
    this.conectarClick.emit();
  }

  desconectar(): void {
    this.desconectarClick.emit();
  }

  cambiarFoto(): void {
    if (this.usuario) {
      this.cambiarFotoClick.emit();
    }
  }

  get nombreCompleto(): string {
    if (!this.usuario) {
      return 'Invitado';
    }

    return [this.usuario.nombre, this.usuario.ap, this.usuario.am]
      .filter((dato) => !!dato)
      .join(' ');
  }

  get fotoUrl(): string {
    if (this.usuario?.foto) {
      return `${environment.apiUrl}/fotos/${encodeURIComponent(this.usuario.foto)}`;
    }
    return '/img/foto-default.png';
  }
}
