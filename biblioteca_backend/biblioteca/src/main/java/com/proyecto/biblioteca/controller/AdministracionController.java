package com.proyecto.biblioteca.controller;

import com.proyecto.biblioteca.service.AdministracionService;
import com.proyecto.biblioteca.service.AdministracionService.Asignacion;
import com.proyecto.biblioteca.service.AdministracionService.Nombre;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
public class AdministracionController {
    private final AdministracionService service;
    public AdministracionController(AdministracionService service) { this.service=service; }

    @GetMapping("/api/roles") public List<Map<String,Object>> roles() { return service.roles(); }
    @PostMapping("/api/roles") public Map<String,String> crearRol(@RequestBody Nombre n) { return service.guardar("roles",null,n); }
    @PutMapping("/api/roles/{id}") public Map<String,String> editarRol(@PathVariable Integer id,@RequestBody Nombre n) {return service.guardar("roles",id,n);}
    @PutMapping("/api/roles/{id}/anular") public Map<String,String> anularRol(@PathVariable Integer id) {return service.estado("roles",id,0);}
    @PutMapping("/api/roles/{id}/habilitar") public Map<String,String> habilitarRol(@PathVariable Integer id) {return service.estado("roles",id,1);}

    @GetMapping("/api/gestion-menus") public List<Map<String,Object>> menus() {return service.menus();}
    @PostMapping("/api/gestion-menus") public Map<String,String> crearMenu(@RequestBody Nombre n) {return service.guardar("menus",null,n);}
    @PutMapping("/api/gestion-menus/{id}") public Map<String,String> editarMenu(@PathVariable Integer id,@RequestBody Nombre n) {return service.guardar("menus",id,n);}
    @PutMapping("/api/gestion-menus/{id}/anular") public Map<String,String> anularMenu(@PathVariable Integer id) {return service.estado("menus",id,0);}
    @PutMapping("/api/gestion-menus/{id}/habilitar") public Map<String,String> habilitarMenu(@PathVariable Integer id) {return service.estado("menus",id,1);}

    @GetMapping("/api/asignaciones/{tipo}")
    public Map<String,Object> asignaciones(@PathVariable String tipo,@RequestParam(required=false) String padre) {return service.asignaciones(tipo,padre);}
    @PutMapping("/api/asignaciones/{tipo}")
    public Map<String,String> asignar(@PathVariable String tipo,@RequestBody Asignacion datos) {return service.asignar(tipo,datos);}
}
