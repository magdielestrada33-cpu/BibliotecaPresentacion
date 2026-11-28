package com.proyecto.biblioteca.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.proyecto.biblioteca.model.Proceso;

public interface ProcesoRepo extends JpaRepository<Proceso, Integer> {
    @Query(value = """
        SELECT p.codp, p.nombre, p.enlace, p.estado
        FROM procesos p
        JOIN mepro mp ON mp.codp = p.codp
        WHERE mp.codm = :codm
          AND p.estado = 1
        ORDER BY p.codp
        """, nativeQuery = true)
    List<Proceso> procesosActivosDelMenu(@Param("codm") Integer codm);

    List<Proceso> findAllByOrderByCodpAsc();
}
