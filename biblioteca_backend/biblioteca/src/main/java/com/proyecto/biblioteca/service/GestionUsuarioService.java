package com.proyecto.biblioteca.service;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.proyecto.biblioteca.dto.AccesoRequest;
import com.proyecto.biblioteca.dto.GestionUsuarioRequest;
import com.proyecto.biblioteca.dto.GestionUsuarioResponse;
import com.proyecto.biblioteca.dto.ModificarAccesoRequest;
import com.proyecto.biblioteca.exception.DatosInvalidosException;
import com.proyecto.biblioteca.model.Datos;
import com.proyecto.biblioteca.model.Persona;
import com.proyecto.biblioteca.model.Rolusu;
import com.proyecto.biblioteca.model.Telefono;
import com.proyecto.biblioteca.model.Usuario;
import com.proyecto.biblioteca.repository.DatosRepo;
import com.proyecto.biblioteca.repository.PersonaRepo;
import com.proyecto.biblioteca.repository.RolusuRepo;
import com.proyecto.biblioteca.repository.RolRepo;
import com.proyecto.biblioteca.repository.TelefonoRepo;
import com.proyecto.biblioteca.repository.UsuarioRepo;

@Service
public class GestionUsuarioService {

    private final PersonaRepo personaRepo;
    private final DatosRepo datosRepo;
    private final TelefonoRepo telefonoRepo;
    private final UsuarioRepo usuarioRepo;
    private final PasswordEncoder passwordEncoder;
    private final RolusuRepo rolusuRepo;
    private final RolRepo rolRepo;
    private final CodigoSecuenciaService codigos;
    private final SesionService sesiones;
    private final JdbcTemplate jdbc;

    public GestionUsuarioService(PersonaRepo personaRepo, DatosRepo datosRepo,
            TelefonoRepo telefonoRepo, UsuarioRepo usuarioRepo,
            PasswordEncoder passwordEncoder, RolusuRepo rolusuRepo, RolRepo rolRepo,
            CodigoSecuenciaService codigos, SesionService sesiones, JdbcTemplate jdbc) {
        this.personaRepo = personaRepo;
        this.datosRepo = datosRepo;
        this.telefonoRepo = telefonoRepo;
        this.usuarioRepo = usuarioRepo;
        this.passwordEncoder = passwordEncoder;
        this.rolusuRepo = rolusuRepo;
        this.rolRepo = rolRepo;
        this.codigos = codigos;
        this.sesiones = sesiones;
        this.jdbc = jdbc;
    }

    public List<GestionUsuarioResponse> listar() {
        return personaRepo.findAllByOrderByCodperAsc()
                .stream()
                .map(this::respuesta)
                .toList();
    }

    public GestionUsuarioResponse obtener(Integer codper) {
        Persona persona = buscarPersona(codper);
        return respuesta(persona);
    }

    @Transactional
    public GestionUsuarioResponse crear(GestionUsuarioRequest request) {
        validarPersona(request);
        validarCedula(request.getCi(), null);

        Persona persona = new Persona();
        persona.setCodper(codigos.siguientePersona());
        persona.setEstado(1);
        aplicarPersona(persona, request);
        personaRepo.save(persona);

        guardarCedula(persona.getCodper(), request.getCi());
        reemplazarTelefonos(persona.getCodper(), request.getTelefonos());

        return respuesta(persona);
    }

    @Transactional
    public GestionUsuarioResponse modificar(Integer codper, GestionUsuarioRequest request) {
        validarPersona(request);
        validarCedula(request.getCi(), codper);

        Persona persona = buscarPersona(codper);
        aplicarPersona(persona, request);
        personaRepo.save(persona);

        Datos datosActuales = datosRepo.findByCodper(codper).orElse(null);
        // MPRESTAMO.ci guarda la cédula del usuario prestatario. Conservarla
        // cuando existan préstamos históricos evita romper esa relación.
        if (datosActuales != null && !datosActuales.getCi().equals(request.getCi())) {
            Integer prestamos = jdbc.queryForObject(
                "SELECT count(*) FROM mprestamo WHERE ci=?", Integer.class, datosActuales.getCi());
            if (prestamos != null && prestamos > 0)
                throw new DatosInvalidosException(
                    "No puede cambiar ni quitar la cédula: tiene préstamos históricos relacionados");
        }
        if (request.getCi() == null) {
            if (datosActuales != null) {
                datosRepo.delete(datosActuales);
                datosRepo.flush();
            }
        } else if (datosActuales == null || !request.getCi().equals(datosActuales.getCi())) {
            if (datosActuales != null) {
                datosRepo.delete(datosActuales);
                datosRepo.flush();
            }
            guardarCedula(codper, request.getCi());
        }

        reemplazarTelefonos(codper, request.getTelefonos());
        return respuesta(persona);
    }

    @Transactional
    public void anular(Integer codper) {
        Persona persona = buscarPersona(codper);
        persona.setEstado(0);
        personaRepo.save(persona);
        usuarioRepo.findByCodper(codper).ifPresent(u -> sesiones.cerrarTodas(u.getLogin()));
    }

    @Transactional
    public void habilitar(Integer codper) {
        Persona persona = buscarPersona(codper);
        persona.setEstado(1);
        personaRepo.save(persona);
    }

    @Transactional
    public void asignarAcceso(Integer codper, AccesoRequest request) {
        Persona persona = buscarPersona(codper);
        if (persona.getEstado() != 1) {
            throw new DatosInvalidosException("La persona debe estar activa para asignar acceso");
        }
        if (usuarioRepo.findByCodper(codper).isPresent()) {
            throw new DatosInvalidosException("La persona ya tiene datos de acceso");
        }
        validarAcceso(request == null ? null : request.getLogin(),
                request == null ? null : request.getPassword(),
                request == null ? null : request.getRepetirPassword());

        String login = request.getLogin().trim();
        if (usuarioRepo.existsByLogin(login)) {
            throw new DatosInvalidosException("El nombre de usuario ya existe");
        }

        Usuario usuario = new Usuario();
        usuario.setLogin(login);
        usuario.setPasswd(passwordEncoder.encode(request.getPassword()));
        usuario.setEstado(1);
        usuario.setCodper(codper);
        usuarioRepo.saveAndFlush(usuario);
        // B-4 pide asignar acceso sin un selector de roles.
        // Rol inicial según tipo de persona: bibliotecario (A), consulta (P).
        int rolInicial = "A".equals(persona.getTipoper()) ? 2 : 4;
        if (rolRepo.findById(rolInicial).filter(r -> Integer.valueOf(1).equals(r.getEstado())).isEmpty()) {
            throw new DatosInvalidosException("Falta el rol inicial requerido en PostgreSQL");
        }
        Rolusu relacion = new Rolusu();
        relacion.setCodr(rolInicial);
        relacion.setLogin(login);
        rolusuRepo.save(relacion);
    }

    @Transactional
    public void modificarAcceso(Integer codper, ModificarAccesoRequest request) {
        Usuario usuario = usuarioRepo.findByCodper(codper)
                .orElseThrow(() -> new DatosInvalidosException("La persona no tiene datos de acceso"));

        validarAcceso(usuario.getLogin(),
                request == null ? null : request.getPassword(),
                request == null ? null : request.getRepetirPassword());

        usuario.setPasswd(passwordEncoder.encode(request.getPassword()));
        usuarioRepo.save(usuario);
        sesiones.cerrarTodas(usuario.getLogin());
    }

    private Persona buscarPersona(Integer codper) {
        return personaRepo.findById(codper)
                .orElseThrow(() -> new DatosInvalidosException("Persona no encontrada"));
    }

    private void validarPersona(GestionUsuarioRequest request) {
        if (request == null || request.getNombre() == null || request.getNombre().isBlank()
                || request.getGenero() == null || request.getGenero().isBlank()
                || request.getTipoper() == null || request.getTipoper().isBlank()) {
            throw new DatosInvalidosException("Complete los datos obligatorios de la persona");
        }
        validarLongitud(request.getNombre(), 60, "nombre");
        validarLongitud(request.getAp(), 40, "apellido paterno");
        validarLongitud(request.getAm(), 40, "apellido materno");
        validarLongitud(request.getFoto(), 40, "nombre de la foto");
        String genero = request.getGenero().trim().toUpperCase();
        String tipo = request.getTipoper().trim().toUpperCase();
        if (!genero.equals("M") && !genero.equals("F")) {
            throw new DatosInvalidosException("Género no válido");
        }
        if (!tipo.equals("A") && !tipo.equals("P")) {
            throw new DatosInvalidosException("Tipo de personal no válido");
        }
    }

    private void validarLongitud(String valor, int maximo, String campo) {
        if (valor != null && valor.trim().length() > maximo) {
            throw new DatosInvalidosException("El " + campo + " no puede superar " + maximo + " caracteres");
        }
    }

    private void validarCedula(Integer ci, Integer codperActual) {
        if (ci == null) return;
        if (ci <= 0) throw new DatosInvalidosException("La cédula debe ser un número positivo");
        Datos existente = datosRepo.findById(ci).orElse(null);
        if (existente != null && (codperActual == null || !existente.getCodper().equals(codperActual))) {
            throw new DatosInvalidosException("La cédula ya está registrada");
        }
    }

    private void aplicarPersona(Persona persona, GestionUsuarioRequest request) {
        persona.setNombre(request.getNombre().trim());
        persona.setAp(limpiar(request.getAp()));
        persona.setAm(limpiar(request.getAm()));
        persona.setGenero(request.getGenero().trim().toUpperCase());
        persona.setTipoper(request.getTipoper().trim().toUpperCase());
        if (request.getFoto() != null) {
            persona.setFoto(limpiar(request.getFoto()));
        }
    }

    private void guardarCedula(Integer codper, Integer ci) {
        if (ci == null) return;
        Datos datos = new Datos();
        datos.setCi(ci);
        datos.setCodper(codper);
        datosRepo.save(datos);
    }

    private void reemplazarTelefonos(Integer codper, List<String> telefonos) {
        telefonoRepo.deleteByCodper(codper);
        telefonoRepo.flush();
        for (String numero : normalizarTelefonos(telefonos)) {
            Telefono telefono = new Telefono();
            telefono.setCodper(codper);
            telefono.setNumero(numero);
            telefonoRepo.save(telefono);
        }
    }

    private List<String> normalizarTelefonos(List<String> telefonos) {
        if (telefonos == null) return List.of();
        Set<String> unicos = new LinkedHashSet<>();
        for (String numero : telefonos) {
            String limpio = limpiar(numero);
            if (limpio != null) {
                if (limpio.length() > 20) {
                    throw new DatosInvalidosException("El teléfono no puede superar 20 caracteres");
                }
                unicos.add(limpio);
            }
        }
        return new ArrayList<>(unicos);
    }

    private void validarAcceso(String login, String password, String repetirPassword) {
        if (login == null || login.isBlank() || password == null || password.isBlank()
                || repetirPassword == null || repetirPassword.isBlank()) {
            throw new DatosInvalidosException("Complete usuario, password y repetir password");
        }
        if (login.trim().length() > 15) {
            throw new DatosInvalidosException("El nombre de usuario no puede superar 15 caracteres");
        }
        if (!password.equals(repetirPassword)) {
            throw new DatosInvalidosException("Los password no coinciden");
        }
    }

    private String limpiar(String valor) {
        if (valor == null || valor.isBlank()) return null;
        return valor.trim();
    }

    private GestionUsuarioResponse respuesta(Persona persona) {
        Integer ci = datosRepo.findByCodper(persona.getCodper()).map(Datos::getCi).orElse(null);
        List<String> telefonos = telefonoRepo.findByCodperOrderByNumeroAsc(persona.getCodper())
                .stream().map(Telefono::getNumero).toList();
        Usuario usuario = usuarioRepo.findByCodper(persona.getCodper()).orElse(null);

        return new GestionUsuarioResponse(
                persona.getCodper(), ci, persona.getNombre(), persona.getAp(), persona.getAm(),
                persona.getGenero(), persona.getEstado(), persona.getTipoper(), persona.getFoto(),
                telefonos, usuario != null, usuario == null ? null : usuario.getLogin());
    }
}
