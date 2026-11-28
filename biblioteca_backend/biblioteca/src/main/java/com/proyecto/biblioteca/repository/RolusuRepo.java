package com.proyecto.biblioteca.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.biblioteca.model.Rolusu;
import com.proyecto.biblioteca.model.RolusuId;

public interface RolusuRepo extends JpaRepository<Rolusu, RolusuId> {}
