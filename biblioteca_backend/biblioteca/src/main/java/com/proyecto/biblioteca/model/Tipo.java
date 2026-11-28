package com.proyecto.biblioteca.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "tipos")
public class Tipo {
    @Id
    @Column(name = "codtipo")
    private Integer codtipo;

    @Column(name = "nombre", nullable = false, length = 40)
    private String nombre;

    @Column(name = "estado", nullable = false)
    private Integer estado;

    @Column(name = "sw", nullable = false)
    private Integer sw;

    public Integer getCodtipo() { return codtipo; }
    public void setCodtipo(Integer codtipo) { this.codtipo = codtipo; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public Integer getEstado() { return estado; }
    public void setEstado(Integer estado) { this.estado = estado; }
    public Integer getSw() { return sw; }
    public void setSw(Integer sw) { this.sw = sw; }
}
