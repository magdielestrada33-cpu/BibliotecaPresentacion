// Esta es la ÚNICA dirección que debe cambiarse al trasladar el backend.
const direccionBackend = 'http://localhost:8081';

export const environment = {
  production: false,
  apiUrl: direccionBackend,
  urlApi: `${direccionBackend}/api`
};
