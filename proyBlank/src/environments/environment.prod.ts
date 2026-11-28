/**
 * Configuración usada al generar el APK (ng build --configuration production).
 * Requiere PC con zona Wi-Fi de Windows activa, como en las pruebas de la UAJMS.
 * Para acceder desde cualquier red, sustituya apiUrlAndroid por un HTTPS público
 * y vuelva a generar el APK; no publique la base de datos directamente.
 */
export const environment = {
  production: true,
  apiUrlWeb: 'http://localhost:8081/api',
  apiUrlAndroid: 'http://192.168.137.1:8081/api',
};
