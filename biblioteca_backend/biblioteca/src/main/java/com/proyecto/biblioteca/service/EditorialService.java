package com.proyecto.biblioteca.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.proyecto.biblioteca.dto.EditorialRequest;
import com.proyecto.biblioteca.exception.DatosInvalidosException;
import com.proyecto.biblioteca.model.Editorial;
import com.proyecto.biblioteca.repository.EditorialRepo;

@Service
public class EditorialService {
    private final EditorialRepo repo;
    private final CodigoSecuenciaService codigos;

    public EditorialService(EditorialRepo repo, CodigoSecuenciaService codigos) {
        this.repo = repo;
        this.codigos = codigos;
    }

    public List<Editorial> listar() {
        return repo.findAllByOrderByCodeAsc();
    }

    @Transactional
    public Editorial crear(EditorialRequest request) {
        String nombre = validarNombre(request == null ? null : request.getNombre());
        Editorial editorial = new Editorial();
        editorial.setCode(codigos.siguienteEditorial());
        editorial.setNombre(nombre);
        editorial.setEstado(1);
        return repo.save(editorial);
    }

    @Transactional
    public Editorial modificar(Integer code, EditorialRequest request) {
        Editorial editorial = buscar(code);
        editorial.setNombre(validarNombre(request == null ? null : request.getNombre()));
        return repo.save(editorial);
    }

    @Transactional
    public void anular(Integer code) {
        Editorial editorial = buscar(code);
        editorial.setEstado(0);
        repo.save(editorial);
    }

    @Transactional
    public void habilitar(Integer code) {
        Editorial editorial = buscar(code);
        editorial.setEstado(1);
        repo.save(editorial);
    }

    private Editorial buscar(Integer code) {
        return repo.findById(code)
                .orElseThrow(() -> new DatosInvalidosException("Editorial no encontrada"));
    }

    private String validarNombre(String nombre) {
        if (nombre == null || nombre.isBlank()) {
            throw new DatosInvalidosException("Ingrese el nombre de la editorial");
        }
        String limpio = nombre.trim();
        if (limpio.length() > 40) {
            throw new DatosInvalidosException("El nombre de la editorial no puede superar 40 caracteres");
        }
        return limpio;
    }
}
