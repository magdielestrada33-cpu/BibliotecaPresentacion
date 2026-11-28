import { HttpErrorResponse } from '@angular/common/http';
import { RespuestaError } from '../models/biblioteca.model';

export function mensajeDeError(error: unknown, accion: 'login' | 'consulta'): string {
  if (!(error instanceof HttpErrorResponse)) {
    return error instanceof Error ? error.message : 'No se pudo realizar la operación.';
  }
  if (error.status === 0) {
    return 'No se pudo conectar con Biblioteca. Compruebe que la zona Wi-Fi de la computadora y Spring Boot estén activos.';
  }
  if (error.status === 401) {
    return accion === 'login' ? 'Usuario o contraseña incorrectos, o usuario inactivo.' : 'Su sesión venció. Vuelva a iniciar sesión.';
  }
  if (error.status === 403) return 'No tiene permiso para consultar este préstamo.';
  if (error.status === 404) return 'No se encontró el préstamo solicitado.';
  const contenido = error.error as RespuestaError | string | null;
  if (contenido && typeof contenido === 'object') {
    const texto = contenido.mensaje || contenido.message;
    if (typeof texto === 'string' && texto.trim()) return texto;
  }
  if (typeof contenido === 'string' && contenido.length < 180) return contenido;
  return 'Ocurrió un error al comunicarse con el servidor. Inténtelo nuevamente.';
}
