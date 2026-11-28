package com.proyecto.biblioteca.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import com.proyecto.biblioteca.model.Editorial;

public interface EditorialRepo extends JpaRepository<Editorial, Integer> {
    List<Editorial> findAllByOrderByCodeAsc();

    @Query("select coalesce(max(e.code), 0) from Editorial e")
    Integer maxCode();
}
