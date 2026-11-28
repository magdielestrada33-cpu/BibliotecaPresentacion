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

import com.proyecto.biblioteca.dto.AreaRequest;
import com.proyecto.biblioteca.dto.RespuestaOperacion;
import com.proyecto.biblioteca.model.Area;
import com.proyecto.biblioteca.service.AreaService;

@RestController
@RequestMapping("/api/areas")
public class AreaController {
    private final AreaService service;

    public AreaController(AreaService service) {
        this.service = service;
    }

    @GetMapping
    public List<Area> listar() {
        return service.listar();
    }

    @PostMapping
    public ResponseEntity<RespuestaOperacion<Area>> crear(@RequestBody AreaRequest request) {
        Area guardado = service.crear(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new RespuestaOperacion<>("Área guardada correctamente", guardado));
    }

    @PutMapping("/{coda}")
    public RespuestaOperacion<Area> modificar(@PathVariable Integer coda, @RequestBody AreaRequest request) {
        Area modificado = service.modificar(coda, request);
        return new RespuestaOperacion<>("Área modificada correctamente", modificado);
    }

    @PutMapping("/{coda}/anular")
    public Map<String, String> anular(@PathVariable Integer coda) {
        service.anular(coda);
        return Map.of("mensaje", "Área eliminada lógicamente correctamente");
    }

    @PutMapping("/{coda}/habilitar")
    public Map<String, String> habilitar(@PathVariable Integer coda) {
        service.habilitar(coda);
        return Map.of("mensaje", "Área habilitada correctamente");
    }
}
