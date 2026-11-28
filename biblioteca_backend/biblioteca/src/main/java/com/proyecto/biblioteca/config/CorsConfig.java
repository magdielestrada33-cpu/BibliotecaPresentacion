package com.proyecto.biblioteca.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {
    private final AccesoApiInterceptor acceso;

    public CorsConfig(AccesoApiInterceptor acceso) {
        this.acceso = acceso;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(acceso).addPathPatterns("/api/**");
    }

}
