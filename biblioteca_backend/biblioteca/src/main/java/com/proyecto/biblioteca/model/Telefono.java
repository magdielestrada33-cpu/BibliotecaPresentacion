package com.proyecto.biblioteca.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;

@Entity
@Table(name = "telefonos")
@IdClass(TelefonoId.class)
public class Telefono {

    @Id
    @Column(name = "codper", nullable = false)
    private Integer codper;

    @Id
    @Column(name = "numero", nullable = false, length = 20)
    private String numero;

    public Integer getCodper() { return codper; }
    public void setCodper(Integer codper) { this.codper = codper; }
    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }
}
