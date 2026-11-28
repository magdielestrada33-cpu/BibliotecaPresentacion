package com.proyecto.biblioteca.config;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import com.proyecto.biblioteca.service.SesionService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/** Autorización real basada en rolusu -> rolme -> mepro -> procesos. */
@Component
public class AccesoApiInterceptor implements HandlerInterceptor {
    private final SesionService sesiones;
    private final JdbcTemplate jdbc;

    public AccesoApiInterceptor(SesionService sesiones, JdbcTemplate jdbc) {
        this.sesiones = sesiones;
        this.jdbc = jdbc;
    }

    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) throws IOException {
        String ruta = req.getRequestURI();
        if ("OPTIONS".equalsIgnoreCase(req.getMethod()) || "/api/auth/login".equals(ruta) || ("GET".equalsIgnoreCase(req.getMethod()) && ruta.startsWith("/api/catalogo/"))) {
            return true;
        }
        String cabecera = req.getHeader("Authorization");
        String token = cabecera != null && cabecera.startsWith("Bearer ")
                ? cabecera.substring(7).trim() : null;
        SesionService.Sesion sesion = sesiones.verificar(token);
        if (sesion == null || !usuarioYPersonaActivos(sesion.login())) {
            sesiones.cerrar(token);
            return rechazar(res, 401, "Sesión vencida o usuario inactivo. Vuelva a conectarse.");
        }

        if ("/api/auth/logout".equals(ruta) && "POST".equals(req.getMethod())) return true;

        String rolTexto = req.getHeader("X-Rol-Activo");
        Integer rol = null;
        if (rolTexto != null && !rolTexto.isBlank()) {
            try { rol = Integer.valueOf(rolTexto); }
            catch (NumberFormatException ex) { return rechazar(res, 403, "Rol no válido"); }
            if (!tieneRol(sesion.login(), rol)) return rechazar(res, 403, "Rol no asignado a este usuario");
        }

        if (ruta.startsWith("/api/menus/rol/")) {
            try {
                int solicitado = Integer.parseInt(ruta.substring("/api/menus/rol/".length()));
                if (rol == null || rol != solicitado) return rechazar(res, 403, "Seleccione un rol válido");
                return true;
            } catch (NumberFormatException ex) { return rechazar(res, 403, "Rol no válido"); }
        }
        if (ruta.equals("/api/menus") || ruta.equals("/api/menus/procesos")) return true;

        if (ruta.equals("/api/ejemplares/libres") && "GET".equals(req.getMethod())
                && rol != null && tieneProceso(rol, "/prestamos")) return true;

        if (ruta.startsWith("/api/fotos/")) {
            String solicitado = ruta.substring("/api/fotos/".length());
            if (solicitado.equals(sesion.login()) || (rol != null && tieneProceso(rol, "/usuarios"))) return true;
            return rechazar(res, 403, "Sin permiso para modificar esta fotografía");
        }

        String proceso = null;
        if (ruta.startsWith("/api/gestion-usuarios")) proceso = "/usuarios";
        else if (ruta.startsWith("/api/areas")) proceso = "/areas";
        else if (ruta.startsWith("/api/editoriales")) proceso = "/editoriales";
        else if (ruta.startsWith("/api/tipos")) proceso = "/tipos";
        else if (ruta.startsWith("/api/autores")) proceso = "/autores";
        else if (ruta.startsWith("/api/textos")) proceso = "/textos";
        else if (ruta.startsWith("/api/ejemplares")) proceso = "/ejemplares";
        else if (ruta.startsWith("/api/prestamos")) proceso = "/prestamos";
        else if (ruta.startsWith("/api/devoluciones")) proceso =
            ruta.matches("/api/devoluciones/\\d+/anular") ? "/anular-devoluciones" : "/devoluciones";
        else if (ruta.startsWith("/api/roles")) proceso = "/roles";
        else if (ruta.startsWith("/api/gestion-menus")) proceso = "/menus";
        else if (ruta.startsWith("/api/asignaciones/rolusu")) proceso = "/asignar-roles";
        else if (ruta.startsWith("/api/asignaciones/rolme")) proceso = "/asignar-menus";
        else if (ruta.startsWith("/api/asignaciones/mepro")) proceso = "/asignar-procesos";
        else if (ruta.equals("/api/movil/prestamos") || ruta.matches("/api/movil/prestamos/\\d+")) {
            // El usuario autenticado solo puede CONSULTAR sus préstamos. El servicio filtra por su JWT.
            if ("GET".equalsIgnoreCase(req.getMethod())) return true;
            return rechazar(res, 405, "La aplicación móvil es solo de consulta");
        }

        if (proceso != null && rol != null && tieneProceso(rol, proceso)) {
            // El rol CONSULTA puede navegar por el catálogo sin editar registros.
            if (!"GET".equalsIgnoreCase(req.getMethod()) && rolEsConsulta(rol))
                return rechazar(res, 403, "El rol de consulta es de solo lectura");
            return true;
        }
        return rechazar(res, 403, "No tiene permiso para esta operación con el rol seleccionado");
    }

    private boolean usuarioYPersonaActivos(String login) {
        Integer n = jdbc.queryForObject("""
            SELECT count(*) FROM usuarios u JOIN personas p ON p.codper=u.codper
            WHERE u.login=? AND u.estado=1 AND p.estado=1
            """, Integer.class, login);
        return n != null && n > 0;
    }

    private boolean tieneRol(String login, int codr) {
        Integer n = jdbc.queryForObject("""
            SELECT count(*) FROM rolusu ru JOIN roles r ON r.codr=ru.codr
            WHERE ru.login=? AND ru.codr=? AND r.estado=1
            """, Integer.class, login, codr);
        return n != null && n > 0;
    }

    private boolean rolEsConsulta(int codr) {
        Integer n = jdbc.queryForObject("SELECT count(*) FROM roles WHERE codr=? AND UPPER(nombre)='CONSULTA'",
                Integer.class, codr);
        return n != null && n > 0;
    }

    private boolean tieneProceso(int codr, String enlace) {
        Integer n = jdbc.queryForObject("""
            SELECT count(*) FROM rolme rm
            JOIN roles r ON r.codr=rm.codr AND r.estado=1
            JOIN menus m ON m.codm=rm.codm AND m.estado=1
            JOIN mepro mp ON mp.codm=m.codm
            JOIN procesos p ON p.codp=mp.codp AND p.estado=1
            WHERE rm.codr=? AND p.enlace=?
            """, Integer.class, codr, enlace);
        return n != null && n > 0;
    }

    private boolean rechazar(HttpServletResponse respuesta, int codigo, String mensaje) throws IOException {
        respuesta.setStatus(codigo);
        respuesta.setContentType("application/json;charset=UTF-8");
        String seguro = mensaje.replace("\\", "\\\\").replace("\"", "\\\"");
        respuesta.getOutputStream().write(("{\"mensaje\":\"" + seguro + "\"}").getBytes(StandardCharsets.UTF_8));
        return false;
    }
}
