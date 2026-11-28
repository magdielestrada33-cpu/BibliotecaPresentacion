package com.proyecto.biblioteca.controller;

import com.proyecto.biblioteca.service.CirculacionService;
import com.proyecto.biblioteca.service.CirculacionService.*;
import com.proyecto.biblioteca.service.SesionService;
import com.proyecto.biblioteca.exception.DatosInvalidosException;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import java.util.*;

@RestController
public class CirculacionController {
    private final CirculacionService service;
    private final SesionService sesiones;
    public CirculacionController(CirculacionService service, SesionService sesiones) {
        this.service=service; this.sesiones=sesiones;
    }

    private String login(String auth) {
        SesionService.Sesion sesion=sesiones.verificar(auth!=null && auth.startsWith("Bearer ")?auth.substring(7):null);
        if (sesion==null) throw new DatosInvalidosException("Sesión inválida");
        return sesion.login();
    }

    @GetMapping("/api/ejemplares") public List<Map<String,Object>> ejemplares(@RequestParam(required=false) Integer codt) {
        return service.ejemplares(codt);
    }
    @GetMapping("/api/ejemplares/libres") public List<Map<String,Object>> libres() { return service.libres(); }
    @PostMapping("/api/ejemplares")
    public Map<String,String> agregar(@RequestBody EjemplarDatos datos, @RequestHeader("Authorization") String token) {
        return service.nuevoEjemplar(datos,login(token));
    }
    @PutMapping("/api/ejemplares/{codinv}")
    public Map<String,String> cambiar(@PathVariable Integer codinv,@RequestBody Map<String,Integer> datos) {
        return service.cambiarInventario(codinv, datos.getOrDefault("nuevoCodinv",0));
    }
    @PutMapping("/api/ejemplares/{codinv}/anular")
    public Map<String,String> anular(@PathVariable Integer codinv,@RequestHeader("Authorization") String token) {
        return service.estadoEjemplar(codinv,0,login(token));
    }
    @PutMapping("/api/ejemplares/{codinv}/habilitar")
    public Map<String,String> habilitar(@PathVariable Integer codinv,@RequestHeader("Authorization") String token) {
        return service.estadoEjemplar(codinv,1,login(token));
    }

    @GetMapping("/api/prestamos") public List<Map<String,Object>> prestamos() { return service.prestamos(); }
    @GetMapping("/api/prestamos/lectores") public List<Map<String,Object>> lectores() { return service.lectoresActivos(); }
    @PostMapping("/api/prestamos")
    public Map<String,String> prestar(@RequestBody PrestamoDatos datos,@RequestHeader("Authorization") String token) {
        return service.crearPrestamo(datos,login(token));
    }
    @PutMapping("/api/prestamos/{codp}/anular")
    public Map<String,String> anularPrestamo(@PathVariable Integer codp) { return service.anularPrestamo(codp); }

    @GetMapping("/api/devoluciones") public List<Map<String,Object>> devoluciones() { return service.devoluciones(); }
    @PostMapping("/api/devoluciones")
    public Map<String,String> devolver(@RequestBody DevolucionDatos datos,@RequestHeader("Authorization") String token) {
        return service.devolver(datos,login(token));
    }
    @PutMapping("/api/devoluciones/{codd}/anular")
    public Map<String,String> anularDevolucion(@PathVariable Integer codd) { return service.anularDevolucion(codd); }

    @GetMapping("/api/movil/prestamos")
    public ResponseEntity<List<Map<String,Object>>> misPrestamos(@RequestHeader("Authorization") String token) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(service.prestamosDelUsuario(login(token)));
    }

    /** El préstamo consultado DEBE pertenecer al usuario del JWT (nunca se recibe CI ni login). */
    @GetMapping("/api/movil/prestamos/{codp}")
    public ResponseEntity<Map<String,Object>> detalleMiPrestamo(@PathVariable Integer codp,
                                                   @RequestHeader("Authorization") String token) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(service.prestamoDelUsuario(login(token), codp));
    }
}
