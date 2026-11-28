package com.proyecto.biblioteca.dto;

/**
 * Respuesta de una operación exitosa que permite a Angular mostrar
 * el mensaje decidido por Spring Boot y conservar los datos guardados.
 * Los errores se entregan mediante GlobalExceptionHandler {"mensaje": ...}.
 */
public record RespuestaOperacion<T>(String mensaje, T datos) {
}
