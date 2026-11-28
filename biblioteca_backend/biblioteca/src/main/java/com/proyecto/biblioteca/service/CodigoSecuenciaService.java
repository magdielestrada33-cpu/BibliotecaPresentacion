package com.proyecto.biblioteca.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

/** Códigos atómicos; las secuencias se crean al ejecutar biblioteca.sql. */
@Service
public class CodigoSecuenciaService {
    private final JdbcTemplate jdbc;

    public CodigoSecuenciaService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Integer siguientePersona() { return siguiente("biblioteca_seq_personas"); }
    public Integer siguienteArea() { return siguiente("biblioteca_seq_areas"); }
    public Integer siguienteEditorial() { return siguiente("biblioteca_seq_editoriales"); }
    public Integer siguienteTipo() { return siguiente("biblioteca_seq_tipos"); }
    public Integer siguienteAutor() { return siguiente("biblioteca_seq_autores"); }

    private Integer siguiente(String secuencia) {
        return jdbc.queryForObject("SELECT nextval('" + secuencia + "')", Integer.class);
    }
}
