package com.proyecto.biblioteca.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import com.proyecto.biblioteca.model.Area;

public interface AreaRepo extends JpaRepository<Area, Integer> {
    List<Area> findAllByOrderByCodaAsc();

    @Query("select coalesce(max(a.coda), 0) from Area a")
    Integer maxCoda();
}
