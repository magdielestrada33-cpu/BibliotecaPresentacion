package com.proyecto.biblioteca.controller;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.proyecto.biblioteca.dto.MenuResponse;
import com.proyecto.biblioteca.dto.ProcesoResponse;
import com.proyecto.biblioteca.service.MenuService;

@RestController
@RequestMapping("/api/menus")
public class MenuController {
    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping
    public List<MenuResponse> todos() {
        return menuService.todosLosMenus();
    }

    @GetMapping("/rol/{codr}")
    public List<MenuResponse> menusDelRol(@PathVariable Integer codr) {
        return menuService.menusPorRol(codr);
    }

    @GetMapping("/procesos")
    public List<ProcesoResponse> procesos() {
        return menuService.todosLosProcesos();
    }
}
