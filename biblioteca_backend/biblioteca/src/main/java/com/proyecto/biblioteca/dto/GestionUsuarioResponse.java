package com.proyecto.biblioteca.dto;

import java.util.List;

public class GestionUsuarioResponse {
    private final Integer codper;
    private final Integer ci;
    private final String nombre;
    private final String ap;
    private final String am;
    private final String genero;
    private final Integer estado;
    private final String tipoper;
    private final String foto;
    private final List<String> telefonos;
    private final boolean tieneAcceso;
    private final String login;

    public GestionUsuarioResponse(Integer codper, Integer ci, String nombre, String ap,
            String am, String genero, Integer estado, String tipoper, String foto,
            List<String> telefonos, boolean tieneAcceso, String login) {
        this.codper = codper;
        this.ci = ci;
        this.nombre = nombre;
        this.ap = ap;
        this.am = am;
        this.genero = genero;
        this.estado = estado;
        this.tipoper = tipoper;
        this.foto = foto;
        this.telefonos = telefonos;
        this.tieneAcceso = tieneAcceso;
        this.login = login;
    }

    public Integer getCodper() { return codper; }
    public Integer getCi() { return ci; }
    public String getNombre() { return nombre; }
    public String getAp() { return ap; }
    public String getAm() { return am; }
    public String getGenero() { return genero; }
    public Integer getEstado() { return estado; }
    public String getTipoper() { return tipoper; }
    public String getFoto() { return foto; }
    public List<String> getTelefonos() { return telefonos; }
    public boolean isTieneAcceso() { return tieneAcceso; }
    public String getLogin() { return login; }
}
