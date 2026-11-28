package com.proyecto.biblioteca.service;

import java.util.List;
import org.springframework.stereotype.Service;

import com.proyecto.biblioteca.dto.MenuResponse;
import com.proyecto.biblioteca.dto.ProcesoResponse;
import com.proyecto.biblioteca.model.Menu;
import com.proyecto.biblioteca.repository.MenuRepo;
import com.proyecto.biblioteca.repository.ProcesoRepo;

@Service
public class MenuService {
    private final MenuRepo menuRepo;
    private final ProcesoRepo procesoRepo;

    public MenuService(MenuRepo menuRepo, ProcesoRepo procesoRepo) {
        this.menuRepo = menuRepo;
        this.procesoRepo = procesoRepo;
    }

    public List<MenuResponse> menusPorRol(Integer codr) {
        return menuRepo.menusActivosDelRol(codr)
                .stream()
                .map(this::respuesta)
                .toList();
    }

    public List<MenuResponse> todosLosMenus() {
        return menuRepo.findAll()
                .stream()
                .filter(m -> m.getEstado() != null && m.getEstado() == 1)
                .sorted((a, b) -> a.getCodm().compareTo(b.getCodm()))
                .map(this::respuesta)
                .toList();
    }

    public List<ProcesoResponse> todosLosProcesos() {
        return procesoRepo.findAllByOrderByCodpAsc()
                .stream()
                .filter(p -> p.getEstado() != null && p.getEstado() == 1)
                .map(p -> new ProcesoResponse(p.getCodp(), p.getNombre(), p.getEnlace()))
                .toList();
    }

    private MenuResponse respuesta(Menu menu) {
        List<ProcesoResponse> procesos = procesoRepo.procesosActivosDelMenu(menu.getCodm())
                .stream()
                .map(p -> new ProcesoResponse(p.getCodp(), p.getNombre(), p.getEnlace()))
                .toList();
        return new MenuResponse(menu.getCodm(), menu.getNombre(), procesos);
    }
}
