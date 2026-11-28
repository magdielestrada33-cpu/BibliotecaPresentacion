package com.proyecto.biblioteca.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.proyecto.biblioteca.model.Persona;
import com.proyecto.biblioteca.model.Usuario;
import com.proyecto.biblioteca.repository.PersonaRepo;
import com.proyecto.biblioteca.repository.UsuarioRepo;

@Service
public class FotoService {
    private final UsuarioRepo usuarioRepo;
    private final PersonaRepo personaRepo;

    public FotoService(UsuarioRepo usuarioRepo, PersonaRepo personaRepo) {
        this.usuarioRepo = usuarioRepo;
        this.personaRepo = personaRepo;
    }

    public Optional<String> actualizarFoto(String login, MultipartFile archivo) throws IOException {
        if (archivo == null || archivo.isEmpty() || archivo.getSize() > 5 * 1024 * 1024) return Optional.empty();

        String tipo = archivo.getContentType();
        if (tipo != null
                && !tipo.isBlank()
                && !tipo.startsWith("image/")
                && !tipo.equalsIgnoreCase("application/octet-stream")) {
            return Optional.empty();
        }

        Usuario usuario = usuarioRepo.findByLoginAndEstado(login, 1).orElse(null);
        if (usuario == null) return Optional.empty();

        Persona persona = personaRepo.findById(usuario.getCodper()).orElse(null);
        if (persona == null) return Optional.empty();

        String original = archivo.getOriginalFilename();
        String extension = "";
        if (original != null && original.contains(".")) {
            extension = original.substring(original.lastIndexOf('.')).toLowerCase();
        }

        if (!List.of(".jpg", ".jpeg", ".png", ".webp").contains(extension)) {
            return Optional.empty();
        }

        String nombreArchivo = "p" + persona.getCodper() + "_" + System.currentTimeMillis() + extension;
        Path directorio = Paths.get("uploads", "fotos").toAbsolutePath().normalize();
        Files.createDirectories(directorio);

        Path destino = directorio.resolve(nombreArchivo).normalize();
        Files.copy(archivo.getInputStream(), destino, StandardCopyOption.REPLACE_EXISTING);

        String fotoAnterior = persona.getFoto();
        persona.setFoto(nombreArchivo);
        personaRepo.save(persona);

        if (fotoAnterior != null && !fotoAnterior.isBlank()) {
            Path anterior = directorio.resolve(Paths.get(fotoAnterior).getFileName().toString()).normalize();
            if (anterior.startsWith(directorio) && !anterior.equals(destino)) {
                Files.deleteIfExists(anterior);
            }
        }

        return Optional.of(nombreArchivo);
    }
    public Optional<String> actualizarFotoPersona(Integer codper, MultipartFile archivo) throws IOException {
        if (archivo == null || archivo.isEmpty() || archivo.getSize() > 5 * 1024 * 1024) return Optional.empty();

        String tipo = archivo.getContentType();
        if (tipo != null && !tipo.isBlank() && !tipo.startsWith("image/")
                && !tipo.equalsIgnoreCase("application/octet-stream")) {
            return Optional.empty();
        }

        Persona persona = personaRepo.findById(codper).orElse(null);
        if (persona == null) return Optional.empty();

        String original = archivo.getOriginalFilename();
        String extension = "";
        if (original != null && original.contains(".")) {
            extension = original.substring(original.lastIndexOf('.')).toLowerCase();
        }

        if (!List.of(".jpg", ".jpeg", ".png", ".webp").contains(extension)) {
            return Optional.empty();
        }

        String nombreArchivo = "p" + persona.getCodper() + "_" + System.currentTimeMillis() + extension;
        Path directorio = Paths.get("uploads", "fotos").toAbsolutePath().normalize();
        Files.createDirectories(directorio);

        Path destino = directorio.resolve(nombreArchivo).normalize();
        Files.copy(archivo.getInputStream(), destino, StandardCopyOption.REPLACE_EXISTING);

        String fotoAnterior = persona.getFoto();
        persona.setFoto(nombreArchivo);
        personaRepo.save(persona);

        if (fotoAnterior != null && !fotoAnterior.isBlank()) {
            Path anterior = directorio.resolve(Paths.get(fotoAnterior).getFileName().toString()).normalize();
            if (anterior.startsWith(directorio) && !anterior.equals(destino)) {
                Files.deleteIfExists(anterior);
            }
        }

        return Optional.of(nombreArchivo);
    }

}
