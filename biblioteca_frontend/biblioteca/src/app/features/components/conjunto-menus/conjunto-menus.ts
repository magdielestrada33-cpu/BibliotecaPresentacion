import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Menu } from '../../model/menu';
import { Proceso } from '../../model/proceso';

@Component({
  selector: 'app-conjunto-menus',
  standalone: true,
  imports: [],
  templateUrl: './conjunto-menus.html',
  styleUrl: './conjunto-menus.css'
})
export class ConjuntoMenus {
  @Input() menus: Menu[] = [];
  @Input() procesoActivo: Proceso | null = null;
  @Output() procesoSeleccionado = new EventEmitter<Proceso>();

  seleccionar(proceso: Proceso): void {
    this.procesoSeleccionado.emit(proceso);
  }

  iconoMenu(nombre: string): string {
    const n = nombre.toLowerCase();
    if (n.includes('sistema')) return '⚙';
    if (n.includes('persona')) return '♟';
    if (n.includes('catalog')) return '▤';
    if (n.includes('ejemplar')) return '▣';
    if (n.includes('prestamo')) return '↗';
    if (n.includes('devol')) return '↙';
    if (n.includes('cliente')) return '♟';
    if (n.includes('reporte')) return '▥';
    if (n.includes('config')) return '⚒';
    if (n.includes('servicio')) return '◆';
    return '▦';
  }

  iconoProceso(nombre: string): string {
    const n = nombre.toLowerCase();
    if (n.includes('usuario')) return '◉';
    if (n.includes('personal')) return '●';
    if (n.includes('rol')) return '◆';
    if (n.includes('menu')) return '☰';
    if (n.includes('dato')) return '○';
    if (n.includes('area') || n.includes('área')) return '▦';
    if (n.includes('editorial')) return '▤';
    if (n.includes('tipo')) return '◇';
    if (n.includes('autor')) return '✎';
    if (n.includes('texto')) return '◦';
    if (n.includes('catalog')) return '◦';
    return '○';
  }
}
