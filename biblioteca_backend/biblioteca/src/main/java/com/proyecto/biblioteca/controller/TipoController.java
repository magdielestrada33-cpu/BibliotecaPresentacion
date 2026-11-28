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

import com.proyecto.biblioteca.dto.TipoRequest;
import com.proyecto.biblioteca.dto.RespuestaOperacion;
import com.proyecto.biblioteca.model.Tipo;
import com.proyecto.biblioteca.service.TipoService;

@RestController
@RequestMapping("/api/tipos")
public class TipoController {
    private final TipoService service;

    public TipoController(TipoService service) {
        this.service = service;
    }

    @GetMapping
    public List<Tipo> listar() {
        return service.listar();
    }

    @PostMapping
    public ResponseEntity<RespuestaOperacion<Tipo>> crear(@RequestBody TipoRequest request) {
        Tipo guardado = service.crear(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new RespuestaOperacion<>("Tipo guardado correctamente", guardado));
    }

    @PutMapping("/{codtipo}")
    public RespuestaOperacion<Tipo> modificar(@PathVariable Integer codtipo, @RequestBody TipoRequest request) {
        Tipo modificado = service.modificar(codtipo, request);
        return new RespuestaOperacion<>("Tipo modificado correctamente", modificado);
    }

    @PutMapping("/{codtipo}/anular")
    public Map<String, String> anular(@PathVariable Integer codtipo) {
        service.anular(codtipo);
        return Map.of("mensaje", "Tipo eliminado lógicamente correctamente");
    }

    @PutMapping("/{codtipo}/habilitar")
    public Map<String, String> habilitar(@PathVariable Integer codtipo) {
        service.habilitar(codtipo);
        return Map.of("mensaje", "Tipo habilitado correctamente");
    }
}
