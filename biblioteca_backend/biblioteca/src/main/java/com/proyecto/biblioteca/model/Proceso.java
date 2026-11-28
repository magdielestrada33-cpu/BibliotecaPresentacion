package com.proyecto.biblioteca.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "procesos")
public class Proceso {
    @Id
    @Column(name = "codp")
    private Integer codp;

    @Column(name = "nombre", nullable = false, length = 40)
    private String nombre;

    @Column(name = "enlace", nullable = false, length = 60)
    private String enlace;

    @Column(name = "estado", nullable = false)
    private Integer estado;

    public Integer getCodp() { return codp; }
    public void setCodp(Integer codp) { this.codp = codp; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getEnlace() { return enlace; }
    public void setEnlace(String enlace) { this.enlace = enlace; }
    public Integer getEstado() { return estado; }
    public void setEstado(Integer estado) { this.estado = estado; }
}
