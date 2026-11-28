package com.proyecto.biblioteca.service;

import com.proyecto.biblioteca.exception.DatosInvalidosException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
public class AdministracionService {
    private final JdbcTemplate jdbc;
    public AdministracionService(JdbcTemplate jdbc) { this.jdbc=jdbc; }

    public record Nombre(String nombre) {}
    public record Asignacion(String padre, Integer hijo, Boolean asignado) {}

    public List<Map<String,Object>> roles() {
        return jdbc.queryForList("SELECT codr,nombre,estado FROM roles ORDER BY codr");
    }
    public List<Map<String,Object>> menus() {
        return jdbc.queryForList("SELECT codm,nombre,estado FROM menus ORDER BY codm");
    }

    @Transactional
    public Map<String,String> guardar(String tipo, Integer id, Nombre datos) {
        if (datos==null || datos.nombre()==null || datos.nombre().isBlank() || datos.nombre().length()>40)
            throw new DatosInvalidosException("Ingrese un nombre válido, máximo 40 caracteres");
        String nombre=datos.nombre().trim();
        switch (tipo) {
            case "roles" -> {
                if (id==null) {
                    id=jdbc.queryForObject("SELECT nextval('biblioteca_seq_roles')",Long.class).intValue();
                    jdbc.update("INSERT INTO roles(codr,nombre,estado) VALUES (?,?,1)",id,nombre);
                } else if (jdbc.update("UPDATE roles SET nombre=? WHERE codr=?",nombre,id)!=1)
                    throw new DatosInvalidosException("Rol no encontrado");
            }
            case "menus" -> {
                if (id==null) {
                    id=jdbc.queryForObject("SELECT nextval('biblioteca_seq_menus')",Long.class).intValue();
                    jdbc.update("INSERT INTO menus(codm,nombre,estado) VALUES (?,?,1)",id,nombre);
                } else if (jdbc.update("UPDATE menus SET nombre=? WHERE codm=?",nombre,id)!=1)
                    throw new DatosInvalidosException("Menú no encontrado");
            }
            default -> throw new DatosInvalidosException("Tipo de configuración desconocido");
        }
        return Map.of("mensaje","Registro guardado correctamente");
    }

    @Transactional
    public Map<String,String> estado(String tipo,Integer id,int estado) {
        String sql=switch(tipo) {
            case "roles" -> "UPDATE roles SET estado=? WHERE codr=?";
            case "menus" -> "UPDATE menus SET estado=? WHERE codm=?";
            default -> throw new DatosInvalidosException("Tipo no válido");
        };
        if ("roles".equals(tipo) && id==1 && estado==0)
            throw new DatosInvalidosException("El rol principal de administración no debe deshabilitarse");
        if (jdbc.update(sql,estado,id)!=1) throw new DatosInvalidosException("Registro no encontrado");
        return Map.of("mensaje",estado==1?"Registro habilitado":"Registro dado de baja");
    }

    public Map<String,Object> asignaciones(String tipo,String padre) {
        List<Map<String,Object>> padres;
        List<Map<String,Object>> hijos;
        List<Integer> asignados=List.of();
        switch(tipo) {
            case "mepro" -> {
                padres=menus();
                hijos=jdbc.queryForList("SELECT codp AS id,nombre,estado FROM procesos ORDER BY codp");
                if (padre!=null && padre.matches("\\d+"))
                    asignados=jdbc.queryForList("SELECT codp FROM mepro WHERE codm=?",Integer.class,Integer.valueOf(padre));
            }
            case "rolme" -> {
                padres=roles();
                hijos=jdbc.queryForList("SELECT codm AS id,nombre,estado FROM menus ORDER BY codm");
                if (padre!=null && padre.matches("\\d+"))
                    asignados=jdbc.queryForList("SELECT codm FROM rolme WHERE codr=?",Integer.class,Integer.valueOf(padre));
            }
            case "rolusu" -> {
                padres=jdbc.queryForList("""
                    SELECT u.login AS id, CONCAT(p.nombre,' ',COALESCE(p.ap,''),' ',COALESCE(p.am,'')) AS nombre,
                        u.estado FROM usuarios u JOIN personas p ON p.codper=u.codper ORDER BY p.nombre
                    """);
                hijos=jdbc.queryForList("SELECT codr AS id,nombre,estado FROM roles ORDER BY codr");
                if (padre!=null && !padre.isBlank())
                    asignados=jdbc.queryForList("SELECT codr FROM rolusu WHERE login=?",Integer.class,padre);
            }
            default -> throw new DatosInvalidosException("Asignación no válida");
        }
        // Frontend puede reconocer cualquiera de codm, codr, login o id en padres.
        return Map.of("padres",padres,"hijos",hijos,"asignados",asignados);
    }

    @Transactional
    public Map<String,String> asignar(String tipo,Asignacion datos) {
        if (datos==null || datos.padre()==null || datos.hijo()==null || datos.asignado()==null)
            throw new DatosInvalidosException("Seleccione un registro y su asignación");
        switch(tipo) {
            case "mepro" -> {
                int id=numero(datos.padre());
                if (datos.asignado()) jdbc.update("INSERT INTO mepro(codm,codp) VALUES (?,?) ON CONFLICT DO NOTHING",id,datos.hijo());
                else jdbc.update("DELETE FROM mepro WHERE codm=? AND codp=?",id,datos.hijo());
            }
            case "rolme" -> {
                int id=numero(datos.padre());
                if (datos.asignado()) jdbc.update("INSERT INTO rolme(codr,codm) VALUES (?,?) ON CONFLICT DO NOTHING",id,datos.hijo());
                else jdbc.update("DELETE FROM rolme WHERE codr=? AND codm=?",id,datos.hijo());
            }
            case "rolusu" -> {
                String usuario=datos.padre().trim();
                if (usuario.isBlank() || usuario.length()>15) throw new DatosInvalidosException("Usuario inválido");
                if (datos.asignado()) jdbc.update("INSERT INTO rolusu(codr,login) VALUES (?,?) ON CONFLICT DO NOTHING",datos.hijo(),usuario);
                else {
                    if (datos.hijo()==1) {
                        Integer n=jdbc.queryForObject("SELECT count(*) FROM rolusu WHERE codr=1",Integer.class);
                        if (n!=null && n<=1) throw new DatosInvalidosException("No puede quitar el último administrador");
                    }
                    jdbc.update("DELETE FROM rolusu WHERE codr=? AND login=?",datos.hijo(),usuario);
                }
            }
            default -> throw new DatosInvalidosException("Asignación no válida");
        }
        return Map.of("mensaje","Asignación actualizada correctamente");
    }

    private int numero(String texto) {
        try { return Integer.parseInt(texto); }
        catch (NumberFormatException ex) { throw new DatosInvalidosException("Identificador no válido"); }
    }
}
