package com.proyecto.biblioteca.model;

import java.io.Serializable;
import java.util.Objects;

public class TelefonoId implements Serializable {
    private static final long serialVersionUID = 1L;

    private Integer codper;
    private String numero;

    public TelefonoId() {}

    public TelefonoId(Integer codper, String numero) {
        this.codper = codper;
        this.numero = numero;
    }

    public Integer getCodper() { return codper; }
    public void setCodper(Integer codper) { this.codper = codper; }
    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof TelefonoId that)) return false;
        return Objects.equals(codper, that.codper) && Objects.equals(numero, that.numero);
    }

    @Override
    public int hashCode() {
        return Objects.hash(codper, numero);
    }
}
