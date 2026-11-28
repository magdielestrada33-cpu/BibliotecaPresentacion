package com.proyecto.biblioteca.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.biblioteca.model.Usuario;

public interface UsuarioRepo extends JpaRepository<Usuario, String> {
    Optional<Usuario> findByLoginAndEstado(String login, Integer estado);
    List<Usuario> findAllByOrderByLoginAsc();
    Optional<Usuario> findByCodper(Integer codper);
    boolean existsByLogin(String login);
}
