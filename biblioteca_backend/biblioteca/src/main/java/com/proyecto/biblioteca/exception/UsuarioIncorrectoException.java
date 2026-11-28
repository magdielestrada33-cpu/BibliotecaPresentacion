package com.proyecto.biblioteca.exception;

public class UsuarioIncorrectoException extends RuntimeException {
    public UsuarioIncorrectoException(String mensaje) {
        super(mensaje);
    }
}
