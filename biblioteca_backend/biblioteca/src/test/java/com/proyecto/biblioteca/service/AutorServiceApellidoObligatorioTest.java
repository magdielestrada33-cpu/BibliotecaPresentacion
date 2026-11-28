package com.proyecto.biblioteca.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.proyecto.biblioteca.dto.AutorRequest;
import com.proyecto.biblioteca.exception.DatosInvalidosException;
import com.proyecto.biblioteca.model.Autor;
import com.proyecto.biblioteca.repository.AutorRepo;

@ExtendWith(MockitoExtension.class)
class AutorServiceApellidoObligatorioTest {
    @Mock AutorRepo repo;
    @Mock CodigoSecuenciaService codigos;
    private AutorService service;

    @BeforeEach
    void preparar() {
        service = new AutorService(repo, codigos);
    }

    private AutorRequest autor(String nombre, String ap, String am) {
        AutorRequest datos = new AutorRequest();
        datos.setNombre(nombre);
        datos.setAp(ap);
        datos.setAm(am);
        return datos;
    }

    @Test
    void validaSinGuardarCuandoNoHayNingunApellido() {
        DatosInvalidosException error = assertThrows(DatosInvalidosException.class,
                () -> service.validarDatos(autor("Ana", "", " ")));
        assertEquals("Ingrese al menos un apellido paterno o materno", error.getMessage());
        verifyNoInteractions(repo, codigos);
    }

    @Test
    void crearRechazaAutorSinApellidosAntesDeGuardar() {
        DatosInvalidosException error = assertThrows(DatosInvalidosException.class,
                () -> service.crear(autor("Ana", null, null)));
        assertEquals("Ingrese al menos un apellido paterno o materno", error.getMessage());
        verifyNoInteractions(repo, codigos);
    }

    @Test
    void permiteSoloApellidoPaterno() {
        when(codigos.siguienteAutor()).thenReturn(101);
        when(repo.save(any(Autor.class))).thenAnswer(invocation -> invocation.getArgument(0));
        Autor resultado = service.crear(autor("Ana", "Pérez", ""));
        assertNotNull(resultado);
        assertEquals("Ana", resultado.getNombre());
        assertEquals("Pérez", resultado.getAp());
        verify(repo).save(any(Autor.class));
    }

    @Test
    void permiteSoloApellidoMaterno() {
        when(codigos.siguienteAutor()).thenReturn(102);
        when(repo.save(any(Autor.class))).thenAnswer(invocation -> invocation.getArgument(0));
        Autor resultado = service.crear(autor("Ana", "", "García"));
        assertNotNull(resultado);
        assertEquals("García", resultado.getAm());
        verify(repo).save(any(Autor.class));
    }

    @Test
    void permiteAmbosApellidos() {
        when(codigos.siguienteAutor()).thenReturn(103);
        when(repo.save(any(Autor.class))).thenAnswer(invocation -> invocation.getArgument(0));
        Autor resultado = service.crear(autor("Ana", "Pérez", "García"));
        assertNotNull(resultado);
        assertEquals("Pérez", resultado.getAp());
        assertEquals("García", resultado.getAm());
    }

    @Test
    void noRechazaNombreDeDosLetrasSiTieneApellido() {
        when(codigos.siguienteAutor()).thenReturn(104);
        when(repo.save(any(Autor.class))).thenAnswer(invocation -> invocation.getArgument(0));
        Autor resultado = service.crear(autor("an", "Pérez", null));
        assertNotNull(resultado);
        assertEquals("an", resultado.getNombre());
        verify(repo).save(any(Autor.class));
    }

    @Test
    void modificarRechazaSiNoTieneNingunApellido() {
        DatosInvalidosException error = assertThrows(DatosInvalidosException.class,
                () -> service.modificar(101, autor("Ana", "", null)));
        assertEquals("Ingrese al menos un apellido paterno o materno", error.getMessage());
        verifyNoInteractions(repo, codigos);
    }
}
