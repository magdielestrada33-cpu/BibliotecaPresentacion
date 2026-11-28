package com.proyecto.biblioteca.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.proyecto.biblioteca.dto.AreaRequest;
import com.proyecto.biblioteca.exception.DatosInvalidosException;
import com.proyecto.biblioteca.model.Area;
import com.proyecto.biblioteca.repository.AreaRepo;

@Service
public class AreaService {
    private final AreaRepo repo;
    private final CodigoSecuenciaService codigos;

    public AreaService(AreaRepo repo, CodigoSecuenciaService codigos) {
        this.repo = repo;
        this.codigos = codigos;
    }

    public List<Area> listar() {
        return repo.findAllByOrderByCodaAsc();
    }

    @Transactional
    public Area crear(AreaRequest request) {
        String nombre = validarNombre(request == null ? null : request.getNombre());
        Area area = new Area();
        area.setCoda(codigos.siguienteArea());
        area.setNombre(nombre);
        area.setEstado(1);
        return repo.save(area);
    }

    @Transactional
    public Area modificar(Integer coda, AreaRequest request) {
        Area area = buscar(coda);
        area.setNombre(validarNombre(request == null ? null : request.getNombre()));
        return repo.save(area);
    }

    @Transactional
    public void anular(Integer coda) {
        Area area = buscar(coda);
        area.setEstado(0);
        repo.save(area);
    }

    @Transactional
    public void habilitar(Integer coda) {
        Area area = buscar(coda);
        area.setEstado(1);
        repo.save(area);
    }

    private Area buscar(Integer coda) {
        return repo.findById(coda)
                .orElseThrow(() -> new DatosInvalidosException("Área no encontrada"));
    }

    private String validarNombre(String nombre) {
        if (nombre == null || nombre.isBlank()) {
            throw new DatosInvalidosException("Ingrese el nombre del área");
        }
        String limpio = nombre.trim();
        if (limpio.length() > 40) {
            throw new DatosInvalidosException("El nombre del área no puede superar 40 caracteres");
        }
        return limpio;
    }
}
