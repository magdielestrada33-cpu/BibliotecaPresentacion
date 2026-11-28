package com.proyecto.biblioteca.controller;

import com.proyecto.biblioteca.service.CatalogoService;
import com.proyecto.biblioteca.service.CatalogoService.TextoDatos;
import com.proyecto.biblioteca.exception.DatosInvalidosException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import java.nio.file.*;
import java.io.IOException;
import java.util.*;

@RestController
public class TextoController {
    private final CatalogoService service;
    private final JdbcTemplate jdbc;
    private final Path directorio = Path.of("uploads", "documentos").toAbsolutePath().normalize();

    public TextoController(CatalogoService service, JdbcTemplate jdbc) { this.service=service; this.jdbc=jdbc; }

    @GetMapping("/api/textos")
    public List<Map<String,Object>> listar() { return service.textos(); }

    @PostMapping("/api/textos")
    public Map<String,String> crear(@RequestBody TextoDatos datos) { return service.guardar(null,datos); }

    @PutMapping("/api/textos/{id}")
    public Map<String,String> editar(@PathVariable Integer id, @RequestBody TextoDatos datos) { return service.guardar(id,datos); }

    @PutMapping("/api/textos/{id}/anular")
    public Map<String,String> anular(@PathVariable Integer id) { return service.estado(id,0); }

    @PutMapping("/api/textos/{id}/habilitar")
    public Map<String,String> habilitar(@PathVariable Integer id) { return service.estado(id,1); }

    @PostMapping(value="/api/textos/documentos", consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String,String> documento(@RequestParam("documento") MultipartFile archivo) throws IOException {
        if (archivo.isEmpty() || archivo.getSize()>10*1024*1024)
            throw new DatosInvalidosException("El documento debe ser un PDF de máximo 10 MB");
        byte[] bytes=archivo.getBytes();
        if (bytes.length < 5 || bytes[0]!='%' || bytes[1]!='P' || bytes[2]!='D' || bytes[3]!='F' || bytes[4]!='-')
            throw new DatosInvalidosException("Solo se admiten documentos PDF válidos");
        Files.createDirectories(directorio);
        String nombre=UUID.randomUUID()+".pdf";
        Files.write(directorio.resolve(nombre), bytes, StandardOpenOption.CREATE_NEW);
        return Map.of("mensaje","Archivo subido", "docum",nombre);
    }

    @GetMapping("/api/catalogo/opciones")
    public Map<String,Object> opciones() {
        return Map.of(
            "areas", jdbc.queryForList("SELECT coda,nombre FROM areas WHERE estado=1 ORDER BY nombre"),
            "editoriales", jdbc.queryForList("SELECT code,nombre FROM editoriales WHERE estado=1 ORDER BY nombre"),
            "tipos", jdbc.queryForList("SELECT codtipo,nombre FROM tipos WHERE estado=1 ORDER BY nombre")
        );
    }

    @GetMapping("/api/catalogo/buscar")
    public List<Map<String,Object>> buscar(@RequestParam(defaultValue="") String texto,
            @RequestParam(defaultValue="0") Integer area,
            @RequestParam(defaultValue="0") Integer editorial,
            @RequestParam(defaultValue="0") Integer tipo) {
        return service.buscar(texto,area,editorial,tipo);
    }

    @GetMapping("/api/catalogo/documentos/{nombre:.+}")
    public ResponseEntity<Resource> visualizar(@PathVariable String nombre) throws IOException {
        if (!nombre.matches("[a-zA-Z0-9_-]{1,185}\\.pdf"))
            return ResponseEntity.badRequest().build();
        Integer relacionado = jdbc.queryForObject("""
            SELECT count(*) FROM tipotex x JOIN textos t ON t.codt=x.codt
            WHERE x.docum=? AND t.estado=1
            """,Integer.class,nombre);
        if (relacionado==null || relacionado==0) return ResponseEntity.notFound().build();
        Path archivo=directorio.resolve(nombre).normalize();
        if (!archivo.startsWith(directorio) || !Files.isRegularFile(archivo))
            return ResponseEntity.notFound().build();
        Resource recurso=new UrlResource(archivo.toUri());
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF)
            .header(HttpHeaders.CONTENT_DISPOSITION,"inline; filename=\""+nombre+"\"")
            .header("X-Content-Type-Options", "nosniff").body(recurso);
    }
}
