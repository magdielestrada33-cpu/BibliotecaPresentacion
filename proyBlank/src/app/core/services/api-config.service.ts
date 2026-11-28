import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { environment } from '../../../environments/environment';

/**
 * URL interna del backend: el usuario no debe escribir direcciones en el login.
 * Un APK instalado usa la zona Wi-Fi de Windows; el navegador de la PC localhost.
 * La dirección anterior guardada en localStorage se ignora deliberadamente.
 */
@Injectable({ providedIn: 'root' })
export class ApiConfigService {
  url(): string {
    const url = Capacitor.isNativePlatform() ? environment.apiUrlAndroid : environment.apiUrlWeb;
    return url.replace(/\/+$/, '');
  }
}
