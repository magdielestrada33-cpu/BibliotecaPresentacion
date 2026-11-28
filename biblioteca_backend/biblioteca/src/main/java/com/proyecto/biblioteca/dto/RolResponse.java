package com.proyecto.biblioteca.dto;

public class RolResponse {
    private final Integer codr;
    private final String nombre;

    public RolResponse(Integer codr, String nombre) {
        this.codr = codr;
        this.nombre = nombre;
    }

    public Integer getCodr() { return codr; }
    public String getNombre() { return nombre; }
}
