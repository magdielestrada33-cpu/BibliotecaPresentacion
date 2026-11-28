package com.proyecto.biblioteca.dto;

public class ModificarAccesoRequest {
    private String password;
    private String repetirPassword;

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getRepetirPassword() { return repetirPassword; }
    public void setRepetirPassword(String repetirPassword) { this.repetirPassword = repetirPassword; }
}
