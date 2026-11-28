package com.proyecto.biblioteca.dto;

public class ProcesoResponse {
    private final Integer codp;
    private final String nombre;
    private final String enlace;

    public ProcesoResponse(Integer codp, String nombre, String enlace) {
        this.codp = codp;
        this.nombre = nombre;
        this.enlace = enlace;
    }

    public Integer getCodp() { return codp; }
    public String getNombre() { return nombre; }
    public String getEnlace() { return enlace; }
}
