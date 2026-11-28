package com.proyecto.biblioteca.model;

import java.io.Serializable;
import java.util.Objects;

public class MeproId implements Serializable {
    private Integer codm;
    private Integer codp;

    public MeproId() {}
    public MeproId(Integer codm, Integer codp) { this.codm = codm; this.codp = codp; }
    public Integer getCodm() { return codm; }
    public void setCodm(Integer codm) { this.codm = codm; }
    public Integer getCodp() { return codp; }
    public void setCodp(Integer codp) { this.codp = codp; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof MeproId that)) return false;
        return Objects.equals(codm, that.codm) && Objects.equals(codp, that.codp);
    }

    @Override
    public int hashCode() { return Objects.hash(codm, codp); }
}
