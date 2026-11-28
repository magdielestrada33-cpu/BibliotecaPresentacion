package com.proyecto.biblioteca.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import com.proyecto.biblioteca.model.Persona;

public interface PersonaRepo extends JpaRepository<Persona, Integer> {
    List<Persona> findAllByOrderByCodperAsc();

    @Query("select coalesce(max(p.codper), 0) from Persona p")
    Integer maxCodper();
}
