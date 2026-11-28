import { Component, EventEmitter, Output } from '@angular/core';
@Component({ selector: 'app-portada', standalone: true, templateUrl: './portada.html', styleUrl: './portada.css' })
export class Portada {
  @Output() consultarCatalogo = new EventEmitter<void>();
  @Output() iniciarSesion = new EventEmitter<void>();
}
