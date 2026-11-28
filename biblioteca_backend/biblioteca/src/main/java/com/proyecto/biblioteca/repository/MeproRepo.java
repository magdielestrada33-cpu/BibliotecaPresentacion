package com.proyecto.biblioteca.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.biblioteca.model.Mepro;
import com.proyecto.biblioteca.model.MeproId;

public interface MeproRepo extends JpaRepository<Mepro, MeproId> {}
