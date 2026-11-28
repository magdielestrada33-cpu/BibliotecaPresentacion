import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { logInOutline } from 'ionicons/icons';
import { AuthService } from '../core/services/auth.service';
import { mensajeDeError } from '../core/utils/error-mensaje';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [FormsModule, IonicModule],
})
export class HomePage implements OnInit {
  login = '';
  passwd = '';
  cargando = false;
  error = '';

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly ruta: ActivatedRoute,
  ) {
    addIcons({ logInOutline });
  }

  ngOnInit(): void {
    if (this.ruta.snapshot.queryParamMap.get('sesion') === 'vencida') {
      this.error = 'Su sesión venció. Ingrese nuevamente.';
    } else if (this.auth.autenticado()) {
      void this.router.navigateByUrl('/prestamos', { replaceUrl: true });
    }
  }

  ingresar(): void {
    if (this.cargando) return;
    if (!this.login.trim() || !this.passwd.trim()) {
      this.error = 'Ingrese el usuario y la contraseña.';
      return;
    }
    this.error = '';
    this.cargando = true;
    this.auth.iniciar(this.login.trim(), this.passwd).pipe(
      finalize(() => this.cargando = false),
    ).subscribe({
      next: () => {
        this.passwd = '';
        void this.router.navigateByUrl('/prestamos', { replaceUrl: true });
      },
      error: error => this.error = mensajeDeError(error, 'login'),
    });
  }
}
