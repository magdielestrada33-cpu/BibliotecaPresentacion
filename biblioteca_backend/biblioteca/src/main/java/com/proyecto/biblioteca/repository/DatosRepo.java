package com.proyecto.biblioteca.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.biblioteca.model.Datos;

public interface DatosRepo extends JpaRepository<Datos, Integer> {
    Optional<Datos> findByCodper(Integer codper);
    void deleteByCodper(Integer codper);
}
