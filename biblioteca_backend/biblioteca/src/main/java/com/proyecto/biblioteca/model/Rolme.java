package com.proyecto.biblioteca.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;

@Entity
@Table(name = "rolme")
@IdClass(RolmeId.class)
public class Rolme {
    @Id
    @Column(name = "codr")
    private Integer codr;

    @Id
    @Column(name = "codm")
    private Integer codm;

    public Integer getCodr() { return codr; }
    public void setCodr(Integer codr) { this.codr = codr; }
    public Integer getCodm() { return codm; }
    public void setCodm(Integer codm) { this.codm = codm; }
}
