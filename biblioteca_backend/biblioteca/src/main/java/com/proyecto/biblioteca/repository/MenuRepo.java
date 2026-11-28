package com.proyecto.biblioteca.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.proyecto.biblioteca.model.Menu;

public interface MenuRepo extends JpaRepository<Menu, Integer> {
    @Query(value = """
        SELECT m.codm, m.nombre, m.estado
        FROM menus m
        JOIN rolme rm ON rm.codm = m.codm
        WHERE rm.codr = :codr
          AND m.estado = 1
        ORDER BY m.codm
        """, nativeQuery = true)
    List<Menu> menusActivosDelRol(@Param("codr") Integer codr);
}
