package com.proyecto.biblioteca.model;

import java.io.Serializable;
import java.util.Objects;

public class RolusuId implements Serializable {
    private Integer codr;
    private String login;

    public RolusuId() {}
    public RolusuId(Integer codr, String login) { this.codr = codr; this.login = login; }
    public Integer getCodr() { return codr; }
    public void setCodr(Integer codr) { this.codr = codr; }
    public String getLogin() { return login; }
    public void setLogin(String login) { this.login = login; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof RolusuId that)) return false;
        return Objects.equals(codr, that.codr) && Objects.equals(login, that.login);
    }

    @Override
    public int hashCode() { return Objects.hash(codr, login); }
}
