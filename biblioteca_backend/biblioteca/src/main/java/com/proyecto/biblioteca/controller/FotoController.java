package com.proyecto.biblioteca.controller;

import java.io.IOException;
import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.proyecto.biblioteca.dto.FotoResponse;
import com.proyecto.biblioteca.service.FotoService;

@RestController
@RequestMapping("/api/fotos")
public class FotoController {
    private final FotoService fotoService;

    public FotoController(FotoService fotoService) {
        this.fotoService = fotoService;
    }

    @PutMapping(value = "/{login}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> modificarFoto(@PathVariable String login,
                                           @RequestParam("foto") MultipartFile foto) {
        try {
            return fotoService.actualizarFoto(login, foto)
                    .<ResponseEntity<?>>map(nombre -> ResponseEntity.ok(new FotoResponse(nombre)))
                    .orElseGet(() -> ResponseEntity.badRequest()
                            .body(Map.of("mensaje", "No se pudo modificar la foto")));
        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("mensaje", "Error al guardar la foto"));
        }
    }
}
