import { Component, HostListener, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AlertController, IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { refreshOutline, logOutOutline, chevronDownOutline, bookOutline } from 'ionicons/icons';
import { Prestamo } from '../core/models/biblioteca.model';
import { AuthService } from '../core/services/auth.service';
import { PrestamosService } from '../core/services/prestamos.service';
import { mensajeDeError } from '../core/utils/error-mensaje';

@Component({
  selector: 'app-prestamos',
  standalone: true,
  templateUrl: 'prestamos.page.html',
  styleUrls: ['prestamos.page.scss'],
  imports: [IonicModule],
})
export class PrestamosPage implements OnDestroy {
  prestamos: Prestamo[] = [];
  abierto: number | null = null;
  cargando = false;
  cargandoDetalle: number | null = null;
  error = '';
  errorDetalle = '';
  usuario = this.auth.sesion()?.nombre ?? 'Usuario';
  private temporizador: ReturnType<typeof setInterval> | null = null;
  private consultaEnCurso = false;

  constructor(
    private readonly auth: AuthService,
    private readonly service: PrestamosService,
    private readonly router: Router,
    private readonly alertController: AlertController,
  ) {
    addIcons({ refreshOutline, logOutOutline, chevronDownOutline, bookOutline });
  }

  /** Ionic conserva páginas en memoria: ngOnInit no se repite al regresar. */
  ionViewWillEnter(): void {
    this.usuario = this.auth.sesion()?.nombre ?? 'Usuario';
    this.cargarInformacion();
    this.detenerActualizacion();
    // Consultar cada 5 segundos mientras la app esté visible.
    // El backend responde con los detalles de los préstamos actualizados por la web.
    this.temporizador = setInterval(() => {
      if (document.visibilityState === 'visible' && this.auth.autenticado()) {
        this.cargarInformacion(undefined, true);
      }
    }, 5000);
  }

  ionViewDidLeave(): void { this.detenerActualizacion(); }
  ngOnDestroy(): void { this.detenerActualizacion(); }

  @HostListener('document:visibilitychange')
  alReabrir(): void {
    if (document.visibilityState === 'visible' && this.temporizador !== null) {
      this.cargarInformacion(undefined, true);
    }
  }

  @HostListener('window:online')
  alRecuperarRed(): void {
    if (this.temporizador !== null) this.cargarInformacion(undefined, true);
  }

  @HostListener('window:focus')
  alRecuperarFoco(): void {
    if (this.temporizador !== null) this.cargarInformacion(undefined, true);
  }

  private detenerActualizacion(): void {
    if (this.temporizador !== null) clearInterval(this.temporizador);
    this.temporizador = null;
  }

  cargarInformacion(finalizar?: () => void, silenciosa = false): void {
    if (this.consultaEnCurso) { finalizar?.(); return; }
    this.consultaEnCurso = true;
    if (!finalizar && !silenciosa) this.cargando = true;
    if (!silenciosa) this.error = '';
    this.service.obtenerPrestamos().pipe(finalize(() => {
      this.consultaEnCurso = false;
      this.cargando = false;
      finalizar?.();
    })).subscribe({
      next: prestamos => {
        this.prestamos = Array.isArray(prestamos) ? prestamos : [];
        this.error = ''; // Recuperó conexión: borrar advertencias anteriores.
        if (this.abierto !== null && !this.prestamos.some(p => p.codp === this.abierto)) this.abierto = null;
      },
      error: error => { this.error = mensajeDeError(error, 'consulta'); },
    });
  }

  refrescar(evento: Event): void {
    const refresher = evento.target as HTMLIonRefresherElement | null;
    this.cargarInformacion(() => { void refresher?.complete(); });
  }

  alternar(prestamo: Prestamo): void {
    if (this.abierto === prestamo.codp) { this.abierto = null; this.errorDetalle = ''; return; }
    this.abierto = prestamo.codp;
    this.errorDetalle = '';
    this.cargandoDetalle = prestamo.codp;
    this.service.obtenerDetalle(prestamo.codp).pipe(finalize(() => this.cargandoDetalle = null)).subscribe({
      next: datos => {
        // Solo se actualiza el préstamo consultado; el backend valida su propiedad.
        this.prestamos = this.prestamos.map(p => p.codp === datos.codp ? datos : p);
      },
      error: error => this.errorDetalle = mensajeDeError(error, 'consulta'),
    });
  }

  async salir(): Promise<void> {
    const confirmacion = await this.alertController.create({
      cssClass: 'biblioteca-confirmar-salida',
      header: '¿Cerrar sesión?',
      message: '¿Estás seguro de que deseas cerrar tu sesión?',
      backdropDismiss: true,
      buttons: [
        { text: 'Cancelar', role: 'cancel', cssClass: 'salida-cancelar' },
        { text: 'Cerrar sesión', role: 'confirm', cssClass: 'salida-confirmar' },
      ],
    });

    await confirmacion.present();
    const { role } = await confirmacion.onDidDismiss();
    // Solo salir al confirmar: Cancelar, retroceso y tocar fuera mantienen la sesión.
    if (role !== 'confirm') return;
    this.auth.salir();
    void this.router.navigateByUrl('/home', { replaceUrl: true });
  }
}
