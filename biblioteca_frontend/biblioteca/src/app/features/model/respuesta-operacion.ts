/** Contrato de éxito enviado por Spring Boot para las operaciones de gestión. */
export interface RespuestaOperacion<T> {
  mensaje: string;
  datos: T;
}
