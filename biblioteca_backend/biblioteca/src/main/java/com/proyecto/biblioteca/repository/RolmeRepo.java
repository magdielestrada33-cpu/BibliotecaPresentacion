package com.proyecto.biblioteca.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.biblioteca.model.Rolme;
import com.proyecto.biblioteca.model.RolmeId;

public interface RolmeRepo extends JpaRepository<Rolme, RolmeId> {}
