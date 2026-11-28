package com.proyecto.biblioteca.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.proyecto.biblioteca.dto.TipoRequest;
import com.proyecto.biblioteca.exception.DatosInvalidosException;
import com.proyecto.biblioteca.model.Tipo;
import com.proyecto.biblioteca.repository.TipoRepo;

@Service
public class TipoService {
    private final TipoRepo repo;
    private final CodigoSecuenciaService codigos;

    public TipoService(TipoRepo repo, CodigoSecuenciaService codigos) {
        this.repo = repo;
        this.codigos = codigos;
    }

    public List<Tipo> listar() {
        return repo.findAllByOrderByCodtipoAsc();
    }

    @Transactional
    public Tipo crear(TipoRequest request) {
        validar(request);
        Tipo tipo = new Tipo();
        tipo.setCodtipo(codigos.siguienteTipo());
        aplicar(tipo, request);
        tipo.setEstado(1);
        return repo.save(tipo);
    }

    @Transactional
    public Tipo modificar(Integer codtipo, TipoRequest request) {
        validar(request);
        Tipo tipo = buscar(codtipo);
        aplicar(tipo, request);
        return repo.save(tipo);
    }

    @Transactional
    public void anular(Integer codtipo) {
        Tipo tipo = buscar(codtipo);
        tipo.setEstado(0);
        repo.save(tipo);
    }

    @Transactional
    public void habilitar(Integer codtipo) {
        Tipo tipo = buscar(codtipo);
        tipo.setEstado(1);
        repo.save(tipo);
    }

    private Tipo buscar(Integer codtipo) {
        return repo.findById(codtipo)
                .orElseThrow(() -> new DatosInvalidosException("Tipo no encontrado"));
    }

    private void validar(TipoRequest request) {
        if (request == null || request.getNombre() == null || request.getNombre().isBlank()) {
            throw new DatosInvalidosException("Ingrese el nombre del tipo");
        }
        if (request.getNombre().trim().length() > 40) {
            throw new DatosInvalidosException("El nombre del tipo no puede superar 40 caracteres");
        }
        if (request.getSw() != null && request.getSw() != 0 && request.getSw() != 1) {
            throw new DatosInvalidosException("El valor Con Documento no es válido");
        }
    }

    private void aplicar(Tipo tipo, TipoRequest request) {
        tipo.setNombre(request.getNombre().trim());
        tipo.setSw(request.getSw() != null && request.getSw() == 1 ? 1 : 0);
    }
}
