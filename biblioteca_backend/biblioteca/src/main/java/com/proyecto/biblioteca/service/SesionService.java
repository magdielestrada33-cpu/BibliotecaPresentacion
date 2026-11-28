package com.proyecto.biblioteca.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/** JWT HS256 de cuatro horas. No almacena tokens vigentes; mantiene revocaciones de cierre de sesión. */
@Service
public class SesionService {
    private static final Logger log = LoggerFactory.getLogger(SesionService.class);
    private static final Duration VIGENCIA = Duration.ofHours(4);
    private static final String CABECERA = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9";
    private final byte[] clave;
    private final ObjectMapper json = new ObjectMapper();
    private final Map<String, Instant> revocados = new ConcurrentHashMap<>();
    private final Map<String, Instant> cierreGlobal = new ConcurrentHashMap<>();

    public record Sesion(String login, Instant vencimiento) {}

    public SesionService(@Value("${biblioteca.jwt.secret:}") String secreto) {
        if (secreto == null || secreto.isBlank()) {
            clave = new byte[32];
            new SecureRandom().nextBytes(clave);
            log.warn("BIBLIOTECA_JWT_SECRET no configurado: se generó un secreto temporal. Los tokens caducan tras reiniciar.");
        } else {
            if (secreto.getBytes(StandardCharsets.UTF_8).length < 32) {
                throw new IllegalArgumentException("BIBLIOTECA_JWT_SECRET debe contener al menos 32 bytes");
            }
            clave = secreto.getBytes(StandardCharsets.UTF_8);
        }
    }

    public String iniciar(String login) {
        try {
            Instant ahora = Instant.now();
            // Un nuevo acceso siempre debe ser posterior al último cierre global,
            // incluso si ambos ocurrieron en el mismo milisegundo.
            Instant ultimoCierre = cierreGlobal.get(login);
            long emitidoMs = ultimoCierre == null ? ahora.toEpochMilli()
                : Math.max(ahora.toEpochMilli(), ultimoCierre.toEpochMilli() + 1);
            String payload = json.writeValueAsString(Map.of(
                "sub", login, "iat", ahora.getEpochSecond(),
                "exp", ahora.plus(VIGENCIA).getEpochSecond(),
                "jti", UUID.randomUUID().toString(), "issuedMs", emitidoMs));
            String datos = CABECERA + "." + Base64.getUrlEncoder().withoutPadding()
                .encodeToString(payload.getBytes(StandardCharsets.UTF_8));
            return datos + "." + Base64.getUrlEncoder().withoutPadding().encodeToString(firmar(datos));
        } catch (Exception ex) { throw new IllegalStateException("No se pudo crear el JWT", ex); }
    }

    public Sesion verificar(String token) {
        if (token == null || token.isBlank() || token.length() > 4096) return null;
        try {
            String[] partes = token.split("\\.", -1);
            if (partes.length != 3 || !CABECERA.equals(partes[0])) return null;
            byte[] firma = Base64.getUrlDecoder().decode(partes[2]);
            if (!MessageDigest.isEqual(firma, firmar(partes[0] + "." + partes[1]))) return null;
            JsonNode datos = json.readTree(Base64.getUrlDecoder().decode(partes[1]));
            String login = datos.path("sub").asText("");
            String jti = datos.path("jti").asText("");
            long expiracion = datos.path("exp").asLong(0L);
            long emitido = datos.path("issuedMs").asLong(0L);
            Instant ahora = Instant.now();
            if (login.isBlank() || jti.isBlank() || expiracion <= ahora.getEpochSecond()
                || emitido <= 0 || emitido > ahora.toEpochMilli() + 60000L) return null;
            Instant cierre = cierreGlobal.get(login);
            if (cierre != null && emitido <= cierre.toEpochMilli()) return null;
            Instant revocacion = revocados.get(jti);
            if (revocacion != null) return null;
            revocados.entrySet().removeIf(e -> !e.getValue().isAfter(ahora));
            return new Sesion(login, Instant.ofEpochSecond(expiracion));
        } catch (Exception ex) { return null; }
    }

    public void cerrar(String token) {
        if (verificar(token) == null) return;
        try {
            String[] partes = token.split("\\.");
            JsonNode datos = json.readTree(Base64.getUrlDecoder().decode(partes[1]));
            revocados.put(datos.path("jti").asText(), Instant.ofEpochSecond(datos.path("exp").asLong()));
        } catch (Exception ignored) { /* token inválido: no hay nada que revocar */ }
    }

    public void cerrarTodas(String login) { cierreGlobal.put(login, Instant.now()); }

    private byte[] firmar(String mensaje) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(clave, "HmacSHA256"));
        return mac.doFinal(mensaje.getBytes(StandardCharsets.UTF_8));
    }
}
