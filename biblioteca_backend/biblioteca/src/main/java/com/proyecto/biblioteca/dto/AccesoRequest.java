package com.proyecto.biblioteca.dto;

public class AccesoRequest {
    private String login;
    private String password;
    private String repetirPassword;

    public String getLogin() { return login; }
    public void setLogin(String login) { this.login = login; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getRepetirPassword() { return repetirPassword; }
    public void setRepetirPassword(String repetirPassword) { this.repetirPassword = repetirPassword; }
}
