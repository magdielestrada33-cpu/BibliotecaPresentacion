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

import com.proyecto.biblioteca.dto.EditorialRequest;
import com.proyecto.biblioteca.dto.RespuestaOperacion;
import com.proyecto.biblioteca.model.Editorial;
import com.proyecto.biblioteca.service.EditorialService;

@RestController
@RequestMapping("/api/editoriales")
public class EditorialController {
    private final EditorialService service;

    public EditorialController(EditorialService service) {
        this.service = service;
    }

    @GetMapping
    public List<Editorial> listar() {
        return service.listar();
    }

    @PostMapping
    public ResponseEntity<RespuestaOperacion<Editorial>> crear(@RequestBody EditorialRequest request) {
        Editorial guardado = service.crear(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new RespuestaOperacion<>("Editorial guardada correctamente", guardado));
    }

    @PutMapping("/{code}")
    public RespuestaOperacion<Editorial> modificar(@PathVariable Integer code, @RequestBody EditorialRequest request) {
        Editorial modificado = service.modificar(code, request);
        return new RespuestaOperacion<>("Editorial modificada correctamente", modificado);
    }

    @PutMapping("/{code}/anular")
    public Map<String, String> anular(@PathVariable Integer code) {
        service.anular(code);
        return Map.of("mensaje", "Editorial eliminada lógicamente correctamente");
    }

    @PutMapping("/{code}/habilitar")
    public Map<String, String> habilitar(@PathVariable Integer code) {
        service.habilitar(code);
        return Map.of("mensaje", "Editorial habilitada correctamente");
    }
}
