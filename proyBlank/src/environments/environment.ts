/**
 * Biblioteca Móvil: configuración interna, sin dirección visible en el login.
 * Windows crea la zona Wi-Fi con IP 192.168.137.1 (verificada desde el móvil).
 * El servidor Spring Boot debe seguir activo en el puerto 8081.
 * Si se publica el backend, use una URL HTTPS estable en apiUrlAndroid.
 */
export const environment = {
  production: false,
  apiUrlWeb: 'http://localhost:8081/api',
  apiUrlAndroid: 'http://192.168.137.1:8081/api',
};
