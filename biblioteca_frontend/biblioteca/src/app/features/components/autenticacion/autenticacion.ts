import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { UsuarioAutenticado } from '../../model/usuario-autenticado';

@Component({
  selector: 'app-autenticacion',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './autenticacion.html',
  styleUrl: './autenticacion.css'
})
export class Autenticacion {
  login = '';
  passwd = '';
  error = '';

  @Output() cancelarClick = new EventEmitter<void>();
  @Output() autenticado = new EventEmitter<UsuarioAutenticado>();

  constructor(private readonly authService: AuthService) {}

  // --- Iniciar sesión ---

  aceptar(): void {
    this.error = '';

    this.authService.login({
      login: this.login.trim(),
      passwd: this.passwd
    }).subscribe({
      next: (usuario) => {
        this.autenticado.emit(usuario);
      },

      error: (err) => {
        const mensaje =
          err.error?.mensaje ||
          'Error de comunicación con el servidor';

        this.error = mensaje;
      }
    });
  }

  // --- Cancelar ---

  cancelar(): void {
    this.cancelarClick.emit();
  }
}
