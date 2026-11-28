package com.proyecto.biblioteca.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "personas")
public class Persona {
    @Id
    @Column(name = "codper")
    private Integer codper;

    @Column(name = "nombre", nullable = false, length = 60)
    private String nombre;

    @Column(name = "ap", length = 40)
    private String ap;

    @Column(name = "am", length = 40)
    private String am;

    @Column(name = "genero", nullable = false, length = 1)
    private String genero;

    @Column(name = "estado", nullable = false)
    private Integer estado;

    @Column(name = "tipoper", nullable = false, length = 1)
    private String tipoper;

    @Column(name = "foto", length = 40)
    private String foto;

    public Integer getCodper() { return codper; }
    public void setCodper(Integer codper) { this.codper = codper; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getAp() { return ap; }
    public void setAp(String ap) { this.ap = ap; }
    public String getAm() { return am; }
    public void setAm(String am) { this.am = am; }
    public String getGenero() { return genero; }
    public void setGenero(String genero) { this.genero = genero; }
    public Integer getEstado() { return estado; }
    public void setEstado(Integer estado) { this.estado = estado; }
    public String getTipoper() { return tipoper; }
    public void setTipoper(String tipoper) { this.tipoper = tipoper; }
    public String getFoto() { return foto; }
    public void setFoto(String foto) { this.foto = foto; }
}
