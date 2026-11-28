package com.proyecto.biblioteca.dto;

import java.time.LocalDate;
import java.util.List;

public class LoginResponse {

    private final String login;
    private final String nombre;
    private final String ap;
    private final String am;
    private final String foto;
    private final List<RolResponse> roles;
    private final String token;
    private final LocalDate fecha;
    private final Integer cedula;
    private final String user;
    private final String username;
    private final List<MenuResponse> menus;
    private final List<ProcesoResponse> procesos;

    public LoginResponse(
            String login,
            String nombre,
            String ap,
            String am,
            String foto,
            List<RolResponse> roles,
            String token,
            LocalDate fecha,
            Integer cedula,
            String user,
            String username,
            List<MenuResponse> menus,
            List<ProcesoResponse> procesos) {

        this.login = login;
        this.nombre = nombre;
        this.ap = ap;
        this.am = am;
        this.foto = foto;
        this.roles = roles;
        this.token = token;
        this.fecha = fecha;
        this.cedula = cedula;
        this.user = user;
        this.username = username;
        this.menus = menus;
        this.procesos = procesos;
    }

    public String getLogin() {
        return login;
    }

    public String getNombre() {
        return nombre;
    }

    public String getAp() {
        return ap;
    }

    public String getAm() {
        return am;
    }

    public String getFoto() {
        return foto;
    }

    public List<RolResponse> getRoles() {
        return roles;
    }

    public String getToken() {
        return token;
    }

    public LocalDate getFecha() {
        return fecha;
    }

    public Integer getCedula() {
        return cedula;
    }

    public String getUser() {
        return user;
    }

    public String getUsername() {
        return username;
    }

    public List<MenuResponse> getMenus() {
        return menus;
    }

    public List<ProcesoResponse> getProcesos() {
        return procesos;
    }
}
