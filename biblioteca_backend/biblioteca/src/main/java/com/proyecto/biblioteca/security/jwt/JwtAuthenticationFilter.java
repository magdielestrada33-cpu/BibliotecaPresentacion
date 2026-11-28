package com.proyecto.biblioteca.security.jwt;

import com.proyecto.biblioteca.service.SesionService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.List;

/** Valida cada JWT antes de acceder a las APIs privadas. Los permisos por rol se validan en AccesoApiInterceptor. */
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final SesionService sesiones;
    public JwtAuthenticationFilter(SesionService sesiones) { this.sesiones = sesiones; }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String authorization = request.getHeader("Authorization");
        if (authorization != null && authorization.startsWith("Bearer ")) {
            SesionService.Sesion sesion = sesiones.verificar(authorization.substring(7).trim());
            if (sesion != null) {
                SecurityContextHolder.getContext().setAuthentication(
                    new UsernamePasswordAuthenticationToken(sesion.login(), null, List.of()));
            }
        }
        chain.doFilter(request, response);
    }
}
