package com.proyecto.biblioteca.service;

import com.proyecto.biblioteca.exception.DatosInvalidosException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.*;

@Service
public class CirculacionService {
    private final JdbcTemplate jdbc;
    public CirculacionService(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public record EjemplarDatos(Integer codinv, Integer codt) {}
    public record PrestamoDatos(Integer ci, LocalDate fini, LocalDate ffin, Integer tipopres, List<Integer> ejemplares, LocalDate fecha) {}
    public record DevolucionDatos(Integer codp, List<Integer> ejemplares) {}

    public List<Map<String,Object>> ejemplares(Integer codt) {
        int filtro = codt == null ? 0 : codt;
        return jdbc.queryForList("""
            SELECT e.codinv,e.disponible,e.estado,e.codt,t.titulo,e.per_resp,e.per_anula
            FROM ejemplares e JOIN textos t ON t.codt=e.codt
            WHERE (?=0 OR e.codt=?) ORDER BY e.codinv
            """, filtro, filtro);
    }

    @Transactional
    public Map<String,String> nuevoEjemplar(EjemplarDatos datos, String login) {
        if (datos == null || datos.codinv()==null || datos.codinv()<=0 || datos.codt()==null)
            throw new DatosInvalidosException("Seleccione un texto e ingrese un número de inventario válido");
        Integer activo=jdbc.queryForObject("SELECT count(*) FROM textos WHERE codt=? AND estado=1",
            Integer.class, datos.codt());
        if (activo==null || activo==0) throw new DatosInvalidosException("Texto inexistente o dado de baja");
        jdbc.update("INSERT INTO ejemplares(codinv,disponible,estado,codt,per_resp) VALUES (?,1,1,?,?)",
            datos.codinv(), datos.codt(), login);
        return Map.of("mensaje","Ejemplar registrado correctamente");
    }

    @Transactional
    public Map<String,String> cambiarInventario(int anterior, int nuevo) {
        if (nuevo<=0) throw new DatosInvalidosException("El número de inventario debe ser positivo");
        if (anterior == nuevo) return Map.of("mensaje", "El número de inventario no cambió");
        // Compartir este bloqueo con el registro de préstamos evita que una
        // operación simultánea utilice el código que estamos modificando.
        List<Map<String,Object>> libre = jdbc.queryForList(
            "SELECT codinv FROM ejemplares WHERE codinv=? AND disponible=1 FOR UPDATE", anterior);
        if (libre.isEmpty()) throw new DatosInvalidosException("No existe el ejemplar o está prestado");
        // Los detalles de préstamo y devolución tienen claves foráneas hacia EJEMPLARES.
        // Cambiar una clave utilizada en el historial rompería la integridad referencial.
        Integer movimientos = jdbc.queryForObject("""
            SELECT (SELECT count(*) FROM dprestamo WHERE codinv=?)
                 + (SELECT count(*) FROM ddevol WHERE codinv=?)
            """, Integer.class, anterior, anterior);
        if (movimientos != null && movimientos > 0)
            throw new DatosInvalidosException(
                "Este ejemplar tiene historial de préstamos/devoluciones. Su número no puede cambiarse");
        Integer repetido = jdbc.queryForObject("SELECT count(*) FROM ejemplares WHERE codinv=?",
            Integer.class, nuevo);
        if (repetido != null && repetido > 0)
            throw new DatosInvalidosException("El nuevo número de inventario ya existe");
        if (jdbc.update("UPDATE ejemplares SET codinv=? WHERE codinv=? AND disponible=1",nuevo,anterior)!=1)
            throw new DatosInvalidosException("No existe el ejemplar o está prestado");
        return Map.of("mensaje","Número de inventario actualizado");
    }

    @Transactional
    public Map<String,String> estadoEjemplar(int codinv, int estado, String login) {
        List<Map<String,Object>> libres = jdbc.queryForList(
            "SELECT codinv FROM ejemplares WHERE codinv=? AND disponible=1 FOR UPDATE", codinv);
        if (libres.isEmpty())
            throw new DatosInvalidosException("El ejemplar no existe o está prestado");
        if (jdbc.update("UPDATE ejemplares SET estado=?,per_anula=? WHERE codinv=?", estado,
            estado==0?login:null,codinv)!=1)
            throw new DatosInvalidosException("Ejemplar no encontrado");
        return Map.of("mensaje",estado==1?"Ejemplar habilitado":"Ejemplar dado de baja");
    }

    public List<Map<String,Object>> libres() {
        return jdbc.queryForList("""
            SELECT e.codinv,e.codt,t.titulo FROM ejemplares e JOIN textos t ON t.codt=e.codt
            WHERE e.disponible=1 AND e.estado=1 AND t.estado=1 ORDER BY t.titulo,e.codinv
            """);
    }

    /** Lectores activos con cédula; se consulta usando el permiso del proceso Préstamos. */
    public List<Map<String,Object>> lectoresActivos() {
        return jdbc.queryForList("""
            SELECT d.ci, p.nombre, COALESCE(p.ap,'') AS ap, COALESCE(p.am,'') AS am
            FROM personas p JOIN datos d ON d.codper=p.codper
            WHERE p.estado=1 AND p.tipoper='P'
            ORDER BY p.nombre, p.ap, p.am, d.ci
            """);
    }

    public List<Map<String,Object>> prestamos() {
        List<Map<String,Object>> lista = jdbc.queryForList("""
            SELECT p.*, CONCAT(pe.nombre,' ',COALESCE(pe.ap,''),' ',COALESCE(pe.am,'')) AS persona
            FROM mprestamo p JOIN datos d ON d.ci=p.ci JOIN personas pe ON pe.codper=d.codper
            ORDER BY p.codp DESC
            """);
        for (Map<String,Object> p : lista) {
            convertirFechas(p);
            p.put("detalles", detalles(((Number)p.get("codp")).intValue()));
        }
        return lista;
    }

    public List<Map<String,Object>> prestamosDelUsuario(String login) {
        List<Map<String,Object>> lista = jdbc.queryForList("""
            SELECT p.codp,p.fecha,p.fini,p.ffin,p.tipopres,p.estado,
                CASE WHEN p.tipopres=1 THEN 'Domicilio' ELSE 'Sala' END AS tipo
            FROM mprestamo p JOIN datos d ON d.ci=p.ci
            JOIN usuarios u ON u.codper=d.codper WHERE u.login=?
            ORDER BY p.fecha DESC,p.codp DESC
            """,login);
        for (Map<String,Object> p : lista) {
            convertirFechas(p);
            p.put("detalles", detalles(((Number)p.get("codp")).intValue()));
        }
        return lista;
    }

    /** Consulta individual con restricción del titular desde la sesión autenticada. */
    public Map<String,Object> prestamoDelUsuario(String login, Integer codp) {
        if (codp == null || codp <= 0) throw new java.util.NoSuchElementException("Préstamo no encontrado");
        List<Map<String,Object>> filas = jdbc.queryForList("""
            SELECT p.codp,p.fecha,p.fini,p.ffin,p.tipopres,p.estado,
                   CASE WHEN p.tipopres=1 THEN 'Domicilio' ELSE 'Sala' END AS tipo
            FROM mprestamo p
            JOIN datos d ON d.ci=p.ci
            JOIN usuarios u ON u.codper=d.codper
            WHERE p.codp=? AND u.login=?
            """,codp,login);
        if (filas.isEmpty()) {
            // Un código ajeno y uno inexistente producen el mismo mensaje sin revelar datos.
            throw new java.util.NoSuchElementException("Préstamo no encontrado entre sus registros");
        }
        Map<String,Object> prestamo = filas.get(0);
        convertirFechas(prestamo);
        prestamo.put("detalles", detalles(codp));
        return prestamo;
    }

    private List<Map<String,Object>> detalles(Integer id) {
        return jdbc.queryForList("""
            SELECT d.codinv,d.estado,e.disponible,t.titulo
            FROM dprestamo d JOIN ejemplares e ON e.codinv=d.codinv
            JOIN textos t ON t.codt=e.codt WHERE d.codp=? ORDER BY d.codinv
            """,id);
    }

    @Transactional
    public Map<String,String> crearPrestamo(PrestamoDatos datos, String login) {
        if (datos==null || datos.ci()==null || datos.fini()==null || datos.ffin()==null
            || datos.tipopres()==null || !List.of(1,2).contains(datos.tipopres())
            || datos.ejemplares()==null || datos.ejemplares().isEmpty())
            throw new DatosInvalidosException("Complete las fechas, CI, tipo y ejemplares del préstamo");
        if (datos.ffin().isBefore(datos.fini()))
            throw new DatosInvalidosException("La fecha final no puede ser anterior a la inicial");
        Integer persona = jdbc.queryForObject("""
            SELECT count(*) FROM datos d JOIN personas p ON p.codper=d.codper
            WHERE d.ci=? AND p.estado=1
            """, Integer.class, datos.ci());
        if (persona==null || persona==0) throw new DatosInvalidosException("La cédula no corresponde a una persona activa");
        Set<Integer> ejemplares=new LinkedHashSet<>(datos.ejemplares());
        if (ejemplares.size()!=datos.ejemplares().size() || ejemplares.contains(null))
            throw new DatosInvalidosException("No repita números de inventario");
        for (int codinv : ejemplares) {
            List<Map<String,Object>> resultado=jdbc.queryForList("""
                SELECT e.codinv FROM ejemplares e JOIN textos t ON t.codt=e.codt
                WHERE e.codinv=? AND e.estado=1 AND e.disponible=1 AND t.estado=1 FOR UPDATE OF e
                """,codinv);
            if (resultado.isEmpty()) throw new DatosInvalidosException("El ejemplar "+codinv+" no está libre");
        }
        int codp = jdbc.queryForObject("SELECT nextval('biblioteca_seq_mprestamo')", Long.class).intValue();
        // La fecha del formulario corresponde a la cabecera; para clientes anteriores,
        // que no envían fecha, se conserva el valor de la fecha actual.
        LocalDate fechaRegistro = datos.fecha() != null ? datos.fecha() : LocalDate.now();
        jdbc.update("""
            INSERT INTO mprestamo(codp,fecha,fini,ffin,tipopres,estado,ci,login)
            VALUES (?,?,?,?,?,1,?,?)
            """,codp,fechaRegistro,datos.fini(),datos.ffin(),datos.tipopres(),datos.ci(),login);
        for (int codinv : ejemplares) {
            jdbc.update("INSERT INTO dprestamo(codp,codinv,estado) VALUES (?,?,1)",codp,codinv);
            jdbc.update("UPDATE ejemplares SET disponible=0 WHERE codinv=?",codinv);
        }
        return Map.of("mensaje","Préstamo registrado correctamente", "codp",String.valueOf(codp));
    }

    @Transactional
    public Map<String,String> anularPrestamo(Integer codp) {
        // Bloquear la cabecera para impedir que una devolución simultánea avance
        // mientras se comprueba y anula este préstamo.
        List<Map<String,Object>> cabecera = jdbc.queryForList(
            "SELECT codp FROM mprestamo WHERE codp=? AND estado=1 FOR UPDATE", codp);
        if (cabecera.isEmpty()) throw new DatosInvalidosException("Préstamo no encontrado o anulado");
        Integer devueltos=jdbc.queryForObject("""
            SELECT count(*) FROM dprestamo WHERE codp=? AND estado=0
            """, Integer.class,codp);
        if (devueltos!=null && devueltos>0)
            throw new DatosInvalidosException("No se puede anular un préstamo que ya tiene devoluciones");
        jdbc.update("UPDATE mprestamo SET estado=0 WHERE codp=?",codp);
        jdbc.update("UPDATE ejemplares SET disponible=1 WHERE codinv IN (SELECT codinv FROM dprestamo WHERE codp=?)",codp);
        return Map.of("mensaje","Préstamo anulado y ejemplares liberados");
    }

    public List<Map<String,Object>> devoluciones() {
        List<Map<String,Object>> lista = jdbc.queryForList("""
            SELECT de.codd,de.codp,de.fecha,de.estado,p.ci,pe.nombre,pe.ap,pe.am
            FROM mdevol de JOIN mprestamo p ON p.codp=de.codp
            JOIN datos d ON d.ci=p.ci JOIN personas pe ON pe.codper=d.codper
            ORDER BY de.codd DESC
            """);
        for (Map<String,Object> r : lista) {
            convertirFechas(r);
            r.put("detalles",jdbc.queryForList("""
                SELECT x.codinv,t.titulo FROM ddevol x JOIN ejemplares e ON e.codinv=x.codinv
                JOIN textos t ON t.codt=e.codt WHERE x.codd=? ORDER BY x.codinv
                """,r.get("codd")));
        }
        return lista;
    }

    @Transactional
    public Map<String,String> devolver(DevolucionDatos datos, String login) {
        if (datos==null || datos.codp()==null || datos.ejemplares()==null || datos.ejemplares().isEmpty())
            throw new DatosInvalidosException("Seleccione préstamo y ejemplares a devolver");
        // La misma fila se bloquea en la anulación del préstamo. De esta forma,
        // prestar/devolver/anular no dejan el detalle y el inventario desincronizados.
        List<Map<String,Object>> prestamoActivo = jdbc.queryForList(
            "SELECT codp FROM mprestamo WHERE codp=? AND estado=1 FOR UPDATE", datos.codp());
        if (prestamoActivo.isEmpty())
            throw new DatosInvalidosException("El préstamo no está activo");
        Set<Integer> ejemplares=new LinkedHashSet<>(datos.ejemplares());
        if (ejemplares.size()!=datos.ejemplares().size() || ejemplares.contains(null))
            throw new DatosInvalidosException("No repita ejemplares");
        for (int codinv: ejemplares) {
            List<Map<String,Object>> filas=jdbc.queryForList("""
                SELECT d.codinv FROM dprestamo d WHERE d.codp=? AND d.codinv=? AND d.estado=1 FOR UPDATE
                """,datos.codp(),codinv);
            if (filas.isEmpty()) throw new DatosInvalidosException("El ejemplar "+codinv+" no está pendiente de devolución");
        }
        int codd=jdbc.queryForObject("SELECT nextval('biblioteca_seq_mdevol')", Long.class).intValue();
        jdbc.update("INSERT INTO mdevol(codd,fecha,estado,login,codp) VALUES (?,current_date,1,?,?)",
            codd,login,datos.codp());
        for (int codinv: ejemplares) {
            jdbc.update("INSERT INTO ddevol(codd,codinv) VALUES (?,?)",codd,codinv);
            jdbc.update("UPDATE dprestamo SET estado=0 WHERE codp=? AND codinv=?",datos.codp(),codinv);
            jdbc.update("UPDATE ejemplares SET disponible=1 WHERE codinv=?",codinv);
        }
        return Map.of("mensaje","Devolución registrada correctamente", "codd",String.valueOf(codd));
    }

    @Transactional
    public Map<String,String> anularDevolucion(Integer codd) {
        List<Map<String,Object>> filas=jdbc.queryForList("SELECT codp FROM mdevol WHERE codd=? AND estado=1 FOR UPDATE",codd);
        if (filas.isEmpty()) throw new DatosInvalidosException("Devolución no encontrada o ya anulada");
        int codp=((Number)filas.get(0).get("codp")).intValue();
        if (jdbc.queryForObject("SELECT count(*) FROM mprestamo WHERE codp=? AND estado=1",Integer.class,codp)==0)
            throw new DatosInvalidosException("El préstamo está anulado");
        List<Integer> ejemplares=jdbc.queryForList("SELECT codinv FROM ddevol WHERE codd=?",Integer.class,codd);
        for (int codinv: ejemplares) {
            List<Map<String,Object>> disponibles=jdbc.queryForList("SELECT codinv FROM ejemplares WHERE codinv=? AND disponible=1 FOR UPDATE",codinv);
            if (disponibles.isEmpty()) throw new DatosInvalidosException("El ejemplar "+codinv+" ya fue prestado nuevamente");
            // Incluso si volvió a estar libre, una circulación posterior ya registrada
            // impide reabrir una devolución antigua: no puede coexistir ese historial.
            Integer posteriores = jdbc.queryForObject("""
                SELECT count(*) FROM dprestamo WHERE codinv=? AND codp>?
                """, Integer.class, codinv, codp);
            if (posteriores != null && posteriores > 0)
                throw new DatosInvalidosException("No se puede anular: el ejemplar " + codinv
                    + " tiene préstamos posteriores registrados");
        }
        jdbc.update("UPDATE mdevol SET estado=0 WHERE codd=?",codd);
        for (int codinv: ejemplares) {
            jdbc.update("UPDATE dprestamo SET estado=1 WHERE codp=? AND codinv=?",codp,codinv);
            jdbc.update("UPDATE ejemplares SET disponible=0 WHERE codinv=?",codinv);
        }
        return Map.of("mensaje","Devolución anulada; los ejemplares volvieron al estado prestado");
    }
    private void convertirFechas(Map<String,Object> registro) {
        for (String clave : List.of("fecha", "fini", "ffin")) {
            Object valor=registro.get(clave);
            if (valor!=null) registro.put(clave, valor.toString());
        }
    }

}
