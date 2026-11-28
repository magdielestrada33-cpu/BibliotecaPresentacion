package com.proyecto.biblioteca.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.proyecto.biblioteca.dto.LoginResponse;
import com.proyecto.biblioteca.dto.RolResponse;
import com.proyecto.biblioteca.exception.DatosInvalidosException;
import com.proyecto.biblioteca.exception.PasswordIncorrectoException;
import com.proyecto.biblioteca.exception.UsuarioInactivoException;
import com.proyecto.biblioteca.exception.UsuarioIncorrectoException;
import com.proyecto.biblioteca.model.Datos;
import com.proyecto.biblioteca.model.Persona;
import com.proyecto.biblioteca.model.Usuario;
import com.proyecto.biblioteca.repository.DatosRepo;
import com.proyecto.biblioteca.repository.PersonaRepo;
import com.proyecto.biblioteca.repository.RolRepo;
import com.proyecto.biblioteca.repository.UsuarioRepo;

@Service
public class AuthService {

    private final UsuarioRepo usuarioRepo;
    private final PersonaRepo personaRepo;
    private final RolRepo rolRepo;
    private final DatosRepo datosRepo;
    private final MenuService menuService;
    private final PasswordEncoder passwordEncoder;
    private final SesionService sesiones;

    public AuthService(
            UsuarioRepo usuarioRepo,
            PersonaRepo personaRepo,
            RolRepo rolRepo,
            DatosRepo datosRepo,
            MenuService menuService,
            PasswordEncoder passwordEncoder,
            SesionService sesiones) {

        this.usuarioRepo = usuarioRepo;
        this.personaRepo = personaRepo;
        this.rolRepo = rolRepo;
        this.datosRepo = datosRepo;
        this.menuService = menuService;
        this.passwordEncoder = passwordEncoder;
        this.sesiones = sesiones;
    }

    // --- Iniciar sesión ---

    public LoginResponse login(
            String login,
            String passwd) {

        if (
                login == null ||
                login.isBlank() ||
                passwd == null ||
                passwd.isBlank()
        ) {
            throw new DatosInvalidosException(
                    "Ingrese usuario y password"
            );
        }

        Usuario usuario = usuarioRepo
                .findById(login.trim())
                .orElseThrow(() ->
                        new UsuarioIncorrectoException(
                                "Usuario incorrecto"
                        )
                );

        if (
                usuario.getEstado() == null ||
                usuario.getEstado() != 1
        ) {
            throw new UsuarioInactivoException(
                    "Usuario inactivo"
            );
        }

        if (!passwordEncoder.matches(
                passwd,
                usuario.getPasswd()
        )) {
            throw new PasswordIncorrectoException(
                    "Password incorrecto"
            );
        }

        // --- Persona ---

        Persona persona = personaRepo
                .findById(usuario.getCodper())
                .orElse(null);

        if (persona == null || !Integer.valueOf(1).equals(persona.getEstado())) {
            throw new UsuarioInactivoException("La persona está dada de baja");
        }

        // --- Cédula desde DATOS ---

        Integer cedula = datosRepo
                .findByCodper(usuario.getCodper())
                .map(Datos::getCi)
                .orElse(null);

        // --- Roles activos ---

        List<RolResponse> roles = rolRepo
                .rolesActivosDelUsuario(usuario.getLogin())
                .stream()
                .map(rol ->
                        new RolResponse(
                                rol.getCodr(),
                                rol.getNombre()
                        )
                )
                .toList();

        // --- Nombre completo ---

        String user = persona == null
                ? usuario.getLogin()
                : nombreCompleto(persona);

        // --- Username ---

        String username = usuario.getLogin();

        // --- Token ---

        String token = sesiones.iniciar(usuario.getLogin());

        // --- Respuesta ---

        return new LoginResponse(
                usuario.getLogin(),
                persona != null ? persona.getNombre() : null,
                persona != null ? persona.getAp() : null,
                persona != null ? persona.getAm() : null,
                persona != null ? persona.getFoto() : null,
                roles,
                token,
                LocalDate.now(),
                cedula,
                user,
                username,
                menuService.todosLosMenus(),
                menuService.todosLosProcesos()
        );
    }

    // --- Nombre completo ---

    private String nombreCompleto(Persona persona) {
        return String.join(
                " ",
                valor(persona.getNombre()),
                valor(persona.getAp()),
                valor(persona.getAm())
        )
        .trim()
        .replaceAll("\\s+", " ");
    }

    // --- Evitar null ---

    private String valor(String texto) {
        return texto == null ? "" : texto;
    }
}
