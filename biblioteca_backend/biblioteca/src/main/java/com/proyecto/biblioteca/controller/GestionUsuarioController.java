package com.proyecto.biblioteca.controller;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.proyecto.biblioteca.dto.AccesoRequest;
import com.proyecto.biblioteca.dto.FotoResponse;
import com.proyecto.biblioteca.dto.GestionUsuarioRequest;
import com.proyecto.biblioteca.dto.GestionUsuarioResponse;
import com.proyecto.biblioteca.dto.ModificarAccesoRequest;
import com.proyecto.biblioteca.dto.RespuestaOperacion;
import com.proyecto.biblioteca.service.FotoService;
import com.proyecto.biblioteca.service.GestionUsuarioService;

@RestController
@RequestMapping("/api/gestion-usuarios")
public class GestionUsuarioController {

    private final GestionUsuarioService service;
    private final FotoService fotoService;

    public GestionUsuarioController(GestionUsuarioService service, FotoService fotoService) {
        this.service = service;
        this.fotoService = fotoService;
    }

    @GetMapping
    public List<GestionUsuarioResponse> listar() {
        return service.listar();
    }

    @GetMapping("/{codper}")
    public GestionUsuarioResponse obtener(@PathVariable Integer codper) {
        return service.obtener(codper);
    }

    @PostMapping
    public ResponseEntity<RespuestaOperacion<GestionUsuarioResponse>> crear(@RequestBody GestionUsuarioRequest request) {
        GestionUsuarioResponse guardada = service.crear(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new RespuestaOperacion<>("Persona guardada correctamente", guardada));
    }

    @PutMapping("/{codper}")
    public RespuestaOperacion<GestionUsuarioResponse> modificar(@PathVariable Integer codper,
            @RequestBody GestionUsuarioRequest request) {
        GestionUsuarioResponse modificada = service.modificar(codper, request);
        return new RespuestaOperacion<>("Datos de la persona modificados correctamente", modificada);
    }

    @PutMapping("/{codper}/anular")
    public Map<String, String> anular(@PathVariable Integer codper) {
        service.anular(codper);
        return Map.of("mensaje", "Persona eliminada lógicamente correctamente");
    }

    @PutMapping("/{codper}/habilitar")
    public Map<String, String> habilitar(@PathVariable Integer codper) {
        service.habilitar(codper);
        return Map.of("mensaje", "Persona habilitada correctamente");
    }

    @PostMapping("/{codper}/acceso")
    public Map<String, String> asignarAcceso(@PathVariable Integer codper,
            @RequestBody AccesoRequest request) {
        service.asignarAcceso(codper, request);
        return Map.of("mensaje", "Datos de acceso asignados correctamente");
    }

    @PutMapping("/{codper}/acceso")
    public Map<String, String> modificarAcceso(@PathVariable Integer codper,
            @RequestBody ModificarAccesoRequest request) {
        service.modificarAcceso(codper, request);
        return Map.of("mensaje", "Password modificado correctamente");
    }

    @PutMapping(value = "/{codper}/foto", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> modificarFoto(@PathVariable Integer codper,
            @RequestParam("foto") MultipartFile foto) {
        try {
            return fotoService.actualizarFotoPersona(codper, foto)
                    .<ResponseEntity<?>>map(nombre -> ResponseEntity.ok(new FotoResponse(nombre)))
                    .orElseGet(() -> ResponseEntity.badRequest()
                            .body(Map.of("mensaje", "No se pudo modificar la foto")));
        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("mensaje", "Error al guardar la foto"));
        }
    }
}
