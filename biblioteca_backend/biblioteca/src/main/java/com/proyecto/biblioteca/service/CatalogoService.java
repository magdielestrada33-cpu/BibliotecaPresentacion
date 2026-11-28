package com.proyecto.biblioteca.service;

import com.proyecto.biblioteca.exception.DatosInvalidosException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;

@Service
public class CatalogoService {
    private final JdbcTemplate jdbc;
    public CatalogoService(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public record TipoDocumento(Integer codtipo, String docum) {}
    public record TextoDatos(String titulo, String resumen, String isbn, Integer edicion,
                             LocalDate fechapub, Integer coda, Integer code,
                             List<Integer> autores, List<TipoDocumento> tipos) {}

    public List<Map<String, Object>> textos() {
        List<Map<String, Object>> lista = jdbc.queryForList("""
            SELECT t.*, a.nombre AS area, e.nombre AS editorial
            FROM textos t JOIN areas a ON a.coda=t.coda
            JOIN editoriales e ON e.code=t.code ORDER BY t.codt
            """);
        for (Map<String, Object> t : lista) {
            if (t.get("fechapub") != null) t.put("fechapub", t.get("fechapub").toString());
            int id = ((Number)t.get("codt")).intValue();
            t.put("autores", jdbc.queryForList("SELECT coda FROM escriben WHERE codt=? ORDER BY coda", Integer.class, id));
            t.put("tipos", jdbc.queryForList("SELECT codtipo, docum FROM tipotex WHERE codt=? ORDER BY codtipo", id));
        }
        return lista;
    }

    public List<Map<String, Object>> buscar(String filtro, Integer area, Integer editorial, Integer tipo) {
        String texto = filtro == null ? "" : filtro.trim().toLowerCase(Locale.ROOT);
        int a = area == null ? 0 : area, e = editorial == null ? 0 : editorial, ti = tipo == null ? 0 : tipo;
        List<Map<String,Object>> resultados = jdbc.queryForList("""
            SELECT DISTINCT t.codt, t.titulo, t.resumen, t.isbn, t.edicion, t.fechapub,
                a.nombre AS area, ed.nombre AS editorial, tt.docum,
                COALESCE((SELECT string_agg(au.nombre || ' ' || COALESCE(au.ap,''), ', ')
                    FROM escriben es JOIN autores au ON au.coda=es.coda WHERE es.codt=t.codt),'') AS autores
            FROM textos t JOIN areas a ON a.coda=t.coda JOIN editoriales ed ON ed.code=t.code
            JOIN tipotex tt ON tt.codt=t.codt AND tt.docum IS NOT NULL
                 AND EXISTS(SELECT 1 FROM tipos kt WHERE kt.codtipo=tt.codtipo AND kt.sw=1 AND kt.estado=1)
            WHERE t.estado=1
              AND EXISTS(SELECT 1 FROM tipotex x JOIN tipos ty ON ty.codtipo=x.codtipo
                  WHERE x.codt=t.codt AND ty.sw=1) AND (?=0 OR t.coda=?) AND (?=0 OR t.code=?)
              AND (?=0 OR EXISTS(SELECT 1 FROM tipotex xt WHERE xt.codt=t.codt AND xt.codtipo=?))
              AND (LOWER(t.titulo) LIKE ? OR EXISTS (
                 SELECT 1 FROM escriben x JOIN autores au ON au.coda=x.coda
                 WHERE x.codt=t.codt AND LOWER(CONCAT(au.nombre,' ',au.ap,' ',au.am)) LIKE ?))
            ORDER BY t.titulo
            """, a, a, e, e, ti, ti, "%"+texto+"%", "%"+texto+"%");
        // B-20 lista documentos digitales que realmente puedan abrirse.
        // Se excluyen referencias de ejemplo si el archivo físico todavía no fue subido.
        Path documentos = Path.of("uploads", "documentos").toAbsolutePath().normalize();
        resultados.removeIf(r -> {
            Object dato = r.get("docum");
            if (!(dato instanceof String nombre) || !nombre.matches("[a-zA-Z0-9_-]{1,185}\\.pdf"))
                return true;
            Path archivo = documentos.resolve(nombre).normalize();
            return !archivo.startsWith(documentos) || !Files.isRegularFile(archivo);
        });
        for (Map<String,Object> r : resultados)
            if (r.get("fechapub") != null) r.put("fechapub", r.get("fechapub").toString());
        return resultados;
    }

    @Transactional
    public Map<String, String> guardar(Integer id, TextoDatos datos) {
        if (datos == null || datos.titulo()==null || datos.titulo().isBlank() || datos.titulo().length()>150)
            throw new DatosInvalidosException("Ingrese un título válido (máximo 150 caracteres)");
        if (datos.coda()==null || datos.code()==null)
            throw new DatosInvalidosException("Seleccione un área y una editorial");
        if (datos.tipos()==null || datos.tipos().isEmpty())
            throw new DatosInvalidosException("Seleccione por lo menos un tipo de texto");
        if (datos.resumen()!=null && datos.resumen().length()>1000)
            throw new DatosInvalidosException("El resumen supera 1000 caracteres");
        if (datos.isbn()!=null && datos.isbn().length()>20)
            throw new DatosInvalidosException("El ISBN supera 20 caracteres");
        if (datos.edicion()!=null && datos.edicion()<=0)
            throw new DatosInvalidosException("La edición del texto debe ser positiva");
        if (id == null) {
            id = jdbc.queryForObject("SELECT nextval('biblioteca_seq_textos')", Long.class).intValue();
            jdbc.update(""" 
                INSERT INTO textos(codt,titulo,resumen,isbn,edicion,fechapub,coda,code,estado)
                VALUES (?,?,?,?,?,?,?,?,1)""", id, datos.titulo().trim(), datos.resumen(),
                datos.isbn(), datos.edicion(), datos.fechapub(), datos.coda(), datos.code());
        } else {
            if (jdbc.update("""
                 UPDATE textos SET titulo=?,resumen=?,isbn=?,edicion=?,fechapub=?,coda=?,code=? WHERE codt=?
                 """, datos.titulo().trim(), datos.resumen(), datos.isbn(), datos.edicion(),
                 datos.fechapub(), datos.coda(), datos.code(), id) != 1)
                throw new DatosInvalidosException("El texto no existe");
            jdbc.update("DELETE FROM escriben WHERE codt=?", id);
            jdbc.update("DELETE FROM tipotex WHERE codt=?", id);
        }
        for (Integer autor : new LinkedHashSet<>(datos.autores()==null ? List.of() : datos.autores())) {
            if (autor == null) throw new DatosInvalidosException("Autor no válido");
            jdbc.update("INSERT INTO escriben(coda,codt) VALUES (?,?)", autor, id);
        }
        Set<Integer> tipos = new HashSet<>();
        for (TipoDocumento tipo : datos.tipos()) {
            if (tipo == null || tipo.codtipo()==null || !tipos.add(tipo.codtipo()))
                throw new DatosInvalidosException("No se permiten tipos duplicados");
            String documento = tipo.docum()==null || tipo.docum().isBlank()?null:tipo.docum().trim();
            if (documento!=null && (!documento.matches("[a-zA-Z0-9_-]{1,185}\\.pdf") || documento.length()>200))
                throw new DatosInvalidosException("Nombre de documento digital inválido");
            List<Integer> sw = jdbc.queryForList(
                "SELECT sw FROM tipos WHERE codtipo=? AND estado=1", Integer.class, tipo.codtipo());
            if (sw.isEmpty()) throw new DatosInvalidosException("Seleccione un tipo de texto activo");
            if (sw.get(0) == 1) {
                if (documento == null) throw new DatosInvalidosException(
                    "Debe subir un documento PDF para cada tipo de texto digital");
                Path carpeta = Path.of("uploads", "documentos").toAbsolutePath().normalize();
                Path archivo = carpeta.resolve(documento).normalize();
                if (!archivo.startsWith(carpeta) || !Files.isRegularFile(archivo))
                    throw new DatosInvalidosException("No se encontró el PDF subido: " + documento);
            }
            jdbc.update("INSERT INTO tipotex(codt,codtipo,docum) VALUES (?,?,?)", id, tipo.codtipo(), documento);
        }
        return Map.of("mensaje", "Datos del texto guardados correctamente", "codt", String.valueOf(id));
    }

    @Transactional
    public Map<String, String> estado(Integer id, int nuevo) {
        if (nuevo==0) {
            Integer prestados = jdbc.queryForObject("""
                SELECT count(*) FROM ejemplares e JOIN dprestamo d ON d.codinv=e.codinv
                JOIN mprestamo p ON p.codp=d.codp
                WHERE e.codt=? AND e.disponible=0 AND e.estado=1 AND d.estado=1 AND p.estado=1
                """, Integer.class, id);
            if (prestados!=null && prestados>0)
                throw new DatosInvalidosException("No se puede dar de baja un texto con ejemplares prestados");
        }
        if (jdbc.update("UPDATE textos SET estado=? WHERE codt=?", nuevo, id)!=1)
            throw new DatosInvalidosException("Texto no encontrado");
        return Map.of("mensaje", nuevo==1 ? "Texto habilitado" : "Texto dado de baja");
    }
}
