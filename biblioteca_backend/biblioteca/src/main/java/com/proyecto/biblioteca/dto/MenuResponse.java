package com.proyecto.biblioteca.dto;

import java.util.List;

public class MenuResponse {
    private final Integer codm;
    private final String nombre;
    private final List<ProcesoResponse> procesos;

    public MenuResponse(Integer codm, String nombre, List<ProcesoResponse> procesos) {
        this.codm = codm;
        this.nombre = nombre;
        this.procesos = procesos;
    }

    public Integer getCodm() { return codm; }
    public String getNombre() { return nombre; }
    public List<ProcesoResponse> getProcesos() { return procesos; }
}
