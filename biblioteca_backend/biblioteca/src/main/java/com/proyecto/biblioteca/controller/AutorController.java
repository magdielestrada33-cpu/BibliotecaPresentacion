package com.proyecto.biblioteca.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.proyecto.biblioteca.dto.AutorRequest;
import com.proyecto.biblioteca.dto.RespuestaOperacion;
import com.proyecto.biblioteca.model.Autor;
import com.proyecto.biblioteca.service.AutorService;

@RestController
@RequestMapping("/api/autores")
public class AutorController {
    private final AutorService service;

    public AutorController(AutorService service) {
        this.service = service;
    }

    @GetMapping
    public List<Autor> listar() {
        return service.listar();
    }

    @PostMapping("/validar")
    public ResponseEntity<Void> validar(@RequestBody AutorRequest request) {
        service.validarDatos(request);
        return ResponseEntity.noContent().build();
    }

    @PostMapping
    public ResponseEntity<RespuestaOperacion<Autor>> crear(@RequestBody AutorRequest request) {
        Autor guardado = service.crear(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new RespuestaOperacion<>("Autor guardado correctamente", guardado));
    }

    @PutMapping("/{coda}")
    public RespuestaOperacion<Autor> modificar(@PathVariable Integer coda, @RequestBody AutorRequest request) {
        Autor modificado = service.modificar(coda, request);
        return new RespuestaOperacion<>("Autor modificado correctamente", modificado);
    }

    @PutMapping("/{coda}/anular")
    public Map<String, String> anular(@PathVariable Integer coda) {
        service.anular(coda);
        return Map.of("mensaje", "Autor eliminado lógicamente correctamente");
    }

    @PutMapping("/{coda}/habilitar")
    public Map<String, String> habilitar(@PathVariable Integer coda) {
        service.habilitar(coda);
        return Map.of("mensaje", "Autor habilitado correctamente");
    }
}
