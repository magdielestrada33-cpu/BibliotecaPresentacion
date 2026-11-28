package com.proyecto.biblioteca.exception;

import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // Diferentes causas de acceso denegado comparten el mismo código HTTP,
    // pero sus excepciones y mensajes específicos se mantienen separados.
    @ExceptionHandler({UsuarioIncorrectoException.class,
                       PasswordIncorrectoException.class,
                       UsuarioInactivoException.class})
    public ResponseEntity<Map<String, Object>> accesoDenegado(RuntimeException ex) {
        return respuesta(HttpStatus.UNAUTHORIZED, ex.getMessage());
    }

    @ExceptionHandler(DatosInvalidosException.class)
    public ResponseEntity<Map<String, Object>> datosInvalidos(DatosInvalidosException ex) {
        return respuesta(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    @ExceptionHandler(java.util.NoSuchElementException.class)
    public ResponseEntity<Map<String, Object>> noEncontrado(java.util.NoSuchElementException ex) {
        return respuesta(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> datosDuplicados(DataIntegrityViolationException ex) {
        return respuesta(HttpStatus.CONFLICT,
                "El registro no se pudo guardar porque ya existe un dato relacionado o duplicado");
    }

    private ResponseEntity<Map<String, Object>> respuesta(HttpStatus estado, String mensaje) {
        Map<String, Object> respuesta = new LinkedHashMap<>();
        respuesta.put("mensaje", mensaje);
        respuesta.put("fecha", OffsetDateTime.now());
        return ResponseEntity.status(estado).body(respuesta);
    }
}
