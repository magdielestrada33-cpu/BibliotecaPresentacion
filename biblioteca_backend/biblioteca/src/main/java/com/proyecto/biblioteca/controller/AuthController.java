package com.proyecto.biblioteca.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import java.util.Map;
import com.proyecto.biblioteca.service.SesionService;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.proyecto.biblioteca.dto.LoginRequest;
import com.proyecto.biblioteca.dto.LoginResponse;
import com.proyecto.biblioteca.service.AuthService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;
    private final SesionService sesiones;

    public AuthController(AuthService authService, SesionService sesiones) {
        this.authService = authService;
        this.sesiones = sesiones;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        LoginResponse respuesta = authService.login(
                request != null ? request.getLogin() : null,
                request != null ? request.getPasswd() : null
        );

        return ResponseEntity.ok(respuesta);
    }
    @PostMapping("/logout")
    public Map<String, String> logout(@RequestHeader("Authorization") String cabecera) {
        String token = cabecera.startsWith("Bearer ") ? cabecera.substring(7).trim() : null;
        SesionService.Sesion sesion = sesiones.verificar(token);
        if (sesion != null) sesiones.cerrarTodas(sesion.login());
        return Map.of("mensaje", "Todas las sesiones del usuario han sido cerradas");
    }
}
