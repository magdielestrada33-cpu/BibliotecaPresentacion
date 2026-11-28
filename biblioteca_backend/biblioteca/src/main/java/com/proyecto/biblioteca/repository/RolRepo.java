package com.proyecto.biblioteca.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.proyecto.biblioteca.model.Rol;

public interface RolRepo extends JpaRepository<Rol, Integer> {
    @Query(value = """
        SELECT r.codr, r.nombre, r.estado
        FROM roles r
        JOIN rolusu ru ON ru.codr = r.codr
        WHERE ru.login = :login
          AND r.estado = 1
        ORDER BY r.codr
        """, nativeQuery = true)
    List<Rol> rolesActivosDelUsuario(@Param("login") String login);

    List<Rol> findAllByOrderByCodrAsc();

    @Query("select coalesce(max(r.codr), 0) from Rol r")
    Integer maxCodr();
}
