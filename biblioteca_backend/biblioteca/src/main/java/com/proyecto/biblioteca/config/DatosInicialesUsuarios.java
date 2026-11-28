package com.proyecto.biblioteca.config;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.proyecto.biblioteca.model.Rolusu;
import com.proyecto.biblioteca.model.RolusuId;
import com.proyecto.biblioteca.model.Usuario;
import com.proyecto.biblioteca.repository.PersonaRepo;
import com.proyecto.biblioteca.repository.RolRepo;
import com.proyecto.biblioteca.repository.RolusuRepo;
import com.proyecto.biblioteca.repository.UsuarioRepo;

/**
 * Carga inicial de cuentas para las demostraciones del proyecto.
 *
 * No se guarda ningún hash BCrypt en el script SQL: los hashes se generan
 * desde Spring Boot mediante PasswordEncoder. Las cuentas que ya existen
 * no se actualizan (se conserva su clave, estado y persona vinculada).
 *
 * Desactivar en entornos reales con biblioteca.demo.usuarios.enabled=false.
 */
@Component
@ConditionalOnProperty(name = "biblioteca.demo.usuarios.enabled", havingValue = "true")
public class DatosInicialesUsuarios implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DatosInicialesUsuarios.class);

    private static final Map<String, Integer> CUENTAS = Map.of(
            "prueba", 1,
            "admin", 2,
            "bibliotecario", 3,
            "operador", 4,
            "consulta", 5);

    private static final Map<String, List<Integer>> ROLES_INICIALES = Map.of(
            "prueba", List.of(1, 2, 3, 4),
            "admin", List.of(1),
            "bibliotecario", List.of(2),
            "operador", List.of(3),
            "consulta", List.of(4));

    private final UsuarioRepo usuarioRepo;
    private final PersonaRepo personaRepo;
    private final RolRepo rolRepo;
    private final RolusuRepo rolusuRepo;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;
    private final String claveDemo;

    public DatosInicialesUsuarios(
            UsuarioRepo usuarioRepo,
            PersonaRepo personaRepo,
            RolRepo rolRepo,
            RolusuRepo rolusuRepo,
            PasswordEncoder passwordEncoder,
            JdbcTemplate jdbcTemplate,
            @Value("${biblioteca.demo.usuarios.clave:}") String claveDemo) {
        this.usuarioRepo = usuarioRepo;
        this.personaRepo = personaRepo;
        this.rolRepo = rolRepo;
        this.rolusuRepo = rolusuRepo;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
        this.claveDemo = claveDemo;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (claveDemo == null || claveDemo.length() < 10) {
            throw new IllegalStateException("La contraseña de demostración debe configurarse con BIBLIOTECA_DEMO_USUARIOS_CLAVE (mínimo 10 caracteres)");
        }
        // PERSONAS y ROLES se crean antes desde biblioteca.sql.
        // No modificar usuarios existentes para no romper el inicio de sesión.
        Set<String> cuentasNuevas = new HashSet<>();
        CUENTAS.forEach((login, codper) -> {
            if (crearSoloSiFalta(login, codper)) {
                cuentasNuevas.add(login);
            }
        });

        // Hacer efectivos los INSERT de usuarios antes de crear sus relaciones.
        usuarioRepo.flush();

        // Asignar roles SOLO a las cuentas recién creadas. No reponer roles
        // que alguien haya quitado intencionalmente a un usuario existente.
        ROLES_INICIALES.forEach((login, roles) -> {
            if (!cuentasNuevas.contains(login)) {
                return;
            }
            for (Integer codr : roles) {
                if (rolRepo.existsById(codr) && !rolusuRepo.existsById(new RolusuId(codr, login))) {
                    Rolusu asignacion = new Rolusu();
                    asignacion.setCodr(codr);
                    asignacion.setLogin(login);
                    rolusuRepo.save(asignacion);
                }
            }
        });

        // Estos tres ejemplares de prueba estaban en el SQL anterior,
        // pero requieren primero la creación de los usuarios de prueba.
        // ON CONFLICT evita modificar ejemplares ya existentes.
        if (cuentasNuevas.contains("admin")) {
            insertarEjemplarDePrueba(1001, 1, "admin");
            insertarEjemplarDePrueba(1002, 1, "admin");
        }
        if (cuentasNuevas.contains("bibliotecario")) {
            insertarEjemplarDePrueba(1003, 2, "bibliotecario");
        }
    }

    private boolean crearSoloSiFalta(String login, Integer codper) {
        if (usuarioRepo.existsById(login)) {
            return false;
        }
        if (!personaRepo.existsById(codper)) {
            log.warn("No se creó la cuenta de demostración '{}': falta PERSONAS.codper={}", login, codper);
            return false;
        }
        if (usuarioRepo.findByCodper(codper).isPresent()) {
            log.warn("No se creó la cuenta de demostración '{}': PERSONAS.codper={} ya tiene usuario", login, codper);
            return false;
        }

        Usuario usuario = new Usuario();
        usuario.setLogin(login);
        usuario.setPasswd(passwordEncoder.encode(claveDemo));
        usuario.setEstado(1);
        usuario.setCodper(codper);
        usuarioRepo.save(usuario);
        log.info("Cuenta de demostración '{}' creada con contraseña protegida mediante BCrypt", login);
        return true;
    }

    private void insertarEjemplarDePrueba(int codinv, int codt, String responsable) {
        if (!usuarioRepo.existsById(responsable)) {
            return;
        }
        jdbcTemplate.update("""
                INSERT INTO ejemplares (codinv, disponible, estado, codt, per_resp, per_anula)
                SELECT ?, 1, 1, ?, ?, NULL
                WHERE EXISTS (SELECT 1 FROM textos WHERE codt = ?)
                ON CONFLICT (codinv) DO NOTHING
                """, codinv, codt, responsable, codt);
    }
}
