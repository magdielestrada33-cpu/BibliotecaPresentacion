package com.proyecto.biblioteca.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.proyecto.biblioteca.dto.AutorRequest;
import com.proyecto.biblioteca.exception.DatosInvalidosException;
import com.proyecto.biblioteca.model.Autor;
import com.proyecto.biblioteca.repository.AutorRepo;

@Service
public class AutorService {
    private final AutorRepo repo;
    private final CodigoSecuenciaService codigos;

    public AutorService(AutorRepo repo, CodigoSecuenciaService codigos) {
        this.repo = repo;
        this.codigos = codigos;
    }

    public List<Autor> listar() {
        return repo.findAllByOrderByCodaAsc();
    }

    @Transactional
    public Autor crear(AutorRequest request) {
        validar(request);
        Autor autor = new Autor();
        autor.setCoda(codigos.siguienteAutor());
        autor.setEstado(1);
        aplicar(autor, request);
        return repo.save(autor);
    }

    @Transactional
    public Autor modificar(Integer coda, AutorRequest request) {
        validar(request);
        Autor autor = buscar(coda);
        aplicar(autor, request);
        return repo.save(autor);
    }

    @Transactional
    public void anular(Integer coda) {
        Autor autor = buscar(coda);
        autor.setEstado(0);
        repo.save(autor);
    }

    @Transactional
    public void habilitar(Integer coda) {
        Autor autor = buscar(coda);
        autor.setEstado(1);
        repo.save(autor);
    }

    private Autor buscar(Integer coda) {
        return repo.findById(coda)
                .orElseThrow(() -> new DatosInvalidosException("Autor no encontrado"));
    }

    public void validarDatos(AutorRequest request) {
        validar(request);
    }

    private void validar(AutorRequest request) {
        if (request == null || request.getNombre() == null || request.getNombre().isBlank()) {
            throw new DatosInvalidosException("Ingrese el nombre del autor");
        }
        if (request.getNombre().trim().length() > 60) {
            throw new DatosInvalidosException("El nombre del autor no puede superar 60 caracteres");
        }
        // Debe ingresar al menos uno de los dos apellidos.
        if ((request.getAp() == null || request.getAp().isBlank())
                && (request.getAm() == null || request.getAm().isBlank())) {
            throw new DatosInvalidosException("Ingrese al menos un apellido paterno o materno");
        }
        validarLongitud(request.getAp(), 40, "apellido paterno");
        validarLongitud(request.getAm(), 40, "apellido materno");
        if (request.getGenero() != null && !request.getGenero().isBlank()) {
            String genero = request.getGenero().trim().toUpperCase();
            if (!genero.equals("M") && !genero.equals("F")) {
                throw new DatosInvalidosException("Género no válido");
            }
        }
    }

    private void aplicar(Autor autor, AutorRequest request) {
        autor.setNombre(request.getNombre().trim());
        autor.setAp(limpiar(request.getAp()));
        autor.setAm(limpiar(request.getAm()));
        autor.setGenero(limpiar(request.getGenero()) == null ? null : request.getGenero().trim().toUpperCase());
    }

    private void validarLongitud(String valor, int maximo, String campo) {
        if (valor != null && valor.trim().length() > maximo) {
            throw new DatosInvalidosException("El " + campo + " no puede superar " + maximo + " caracteres");
        }
    }

    private String limpiar(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }
}
