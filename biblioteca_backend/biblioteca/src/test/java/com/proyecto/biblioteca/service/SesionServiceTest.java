package com.proyecto.biblioteca.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class SesionServiceTest {
    private final SesionService service = new SesionService("UnaClaveDeSeguridadParaPruebas2026NoPublica!");

    @Test
    void emiteJwtValido() {
        String jwt = service.iniciar("admin");
        assertEquals(3, jwt.split("\\.").length);
        assertEquals("admin", service.verificar(jwt).login());
    }

    @Test
    void rechazaTokenManipulado() {
        String jwt = service.iniciar("prueba");
        assertNull(service.verificar(jwt.substring(0, jwt.length() - 2) + "00"));
    }

    @Test
    void revocaSesion() {
        String jwt = service.iniciar("prueba");
        service.cerrar(jwt);
        assertNull(service.verificar(jwt));
    }

    @Test
    void revocaTodasLasSesiones() {
        String jwt = service.iniciar("prueba");
        service.cerrarTodas("prueba");
        assertNull(service.verificar(jwt));
    }
}
