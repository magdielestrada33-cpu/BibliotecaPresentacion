package com.proyecto.biblioteca.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import com.proyecto.biblioteca.model.Tipo;

public interface TipoRepo extends JpaRepository<Tipo, Integer> {
    List<Tipo> findAllByOrderByCodtipoAsc();

    @Query("select coalesce(max(t.codtipo), 0) from Tipo t")
    Integer maxCodtipo();
}
