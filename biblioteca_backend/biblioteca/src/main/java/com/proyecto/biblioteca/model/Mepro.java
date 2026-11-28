package com.proyecto.biblioteca.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;

@Entity
@Table(name = "mepro")
@IdClass(MeproId.class)
public class Mepro {
    @Id
    @Column(name = "codm")
    private Integer codm;

    @Id
    @Column(name = "codp")
    private Integer codp;

    public Integer getCodm() { return codm; }
    public void setCodm(Integer codm) { this.codm = codm; }
    public Integer getCodp() { return codp; }
    public void setCodp(Integer codp) { this.codp = codp; }
}
