package com.proyecto.biblioteca.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import com.proyecto.biblioteca.model.Autor;

public interface AutorRepo extends JpaRepository<Autor, Integer> {
    List<Autor> findAllByOrderByCodaAsc();

    @Query("select coalesce(max(a.coda), 0) from Autor a")
    Integer maxCoda();
}
