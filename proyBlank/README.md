> **Versión 27/11/2026:** El login de Biblioteca Móvil ya no pide escribir la dirección de Spring Boot. El APK lleva preconfigurada la zona Wi-Fi de Windows (`192.168.137.1`). La lista y los detalles se consultan cada 5 segundos si la pantalla está visible. Para utilizar otro servidor se modifica la URL del entorno y se recompila el APK. No se incluye un APK precompilado.

# Biblioteca Móvil — Taller I (UAJMS)

Aplicación Ionic **7.2.1 + Angular 20 (standalone)** sobre el proyecto `proyBlank` entregado en clase.

Implementa las dos pantallas solicitadas en las páginas 62 y 63 del documento **proyecto2026**:

- Iniciar sesión con `login` y `passwd` mediante el backend real (`POST /api/auth/login`).
- Consultar únicamente los préstamos del usuario autenticado (`GET /api/movil/prestamos`).
- Tocar un préstamo para ver sus datos y libros (`GET /api/movil/prestamos/{codp}`).
- Mostrar mensajes de usuario/contraseña incorrectos, usuario inactivo, sesión vencida, acceso no autorizado, error de red, préstamo inexistente o lista vacía.
- Cerrar sesión (solicitud a `POST /api/auth/logout` y limpieza de la sesión local).

La app **nunca se conecta directamente a PostgreSQL**. La identidad del lector se obtiene del JWT, no de un `ci` o `login` enviados por la app. La autorización se realiza en el backend.

## Abrir y probar en Windows

1. Abra **Eclipse** y ejecute `BibliotecaPresentacion_4/biblioteca_backend/biblioteca` con su PostgreSQL `biblioteca` configurado. El backend usa el puerto **8081**.
2. Abra la carpeta `proyBlank` en Visual Studio Code.
3. Revise `src/environments/environment.ts`. Para probar en el navegador de la misma PC use `http://localhost:8081/api`.
4. En una terminal dentro de `proyBlank`, ejecute:

   ```powershell
   npm install
   ionic serve
   ```

5. Ingrese el usuario y contraseña que **ya existan** en `usuarios`. La persona de la cuenta debe tener cédula en `datos`. Los préstamos que aparezcan serán los registrados en `mprestamo` con esa cédula, enlazados con `dprestamo` y `textos`.

## Probar en el celular sin escribir la IP

Esta versión **no muestra** “Configurar conexión con el servidor”. Cuando se genera un APK Android, la aplicación consulta automáticamente `http://192.168.137.1:8081/api`. Es la IP de la **Zona con cobertura inalámbrica móvil de Windows 11** comprobada en la práctica desde Chrome del celular.

1. Arranque Spring Boot en Eclipse, puerto `8081`.
2. Active la zona Wi-Fi de Windows y conecte el celular a esa red.
3. Abra `http://192.168.137.1:8081/api/auth/login` en Chrome del celular; un **401** confirma que el servidor es alcanzable (un GET a la ruta de login no inicia sesión).
4. Instale el **APK nuevo**, ingrese el login y contraseña existentes en la base de datos.

En el navegador de la PC, Ionic utiliza `http://localhost:8081/api`. Estos dos valores se definen en `src/environments/environment.ts` y `src/environments/environment.prod.ts`. En Android, `localhost` **no** apunta a la PC. Para conectarse desde cualquier lugar, despliegue el backend con una URL HTTPS estable y actualice `apiUrlAndroid` antes de compilar. No conecte la app directamente a PostgreSQL.

El origen CORS de Capacitor (`http://localhost`) ya está autorizado en Spring Boot. La compilación **debug** de Android debe permitir HTTP local; el script de preparación incluido configura esto automáticamente.

### Preparación asistida desde Windows

Con **Node.js 24**, Android Studio y Android SDK instalados, abra PowerShell dentro de `proyBlank` y ejecute:

```powershell
powershell -ExecutionPolicy Bypass -File .\PREPARAR_APK_WINDOWS.ps1
```

Este script instala las dependencias declaradas (con `npm ci` si hay lockfile o `npm install` si no lo hay), compila Ionic, crea/sincroniza el proyecto nativo Android y habilita conexiones **HTTP solo en la compilación debug**. No cambia PostgreSQL ni ejecuta SQL. Luego ejecute:

```powershell
npx cap open android
```

En Android Studio seleccione **Build > Build Bundle(s) / APK(s) > Build APK(s)**. El archivo a instalar se encuentra en `proyBlank/android/app/build/outputs/apk/debug/app-debug.apk`. La dirección del servidor está preconfigurada internamente para Android como `http://192.168.137.1:8081/api`. Conecte el móvil a la zona Wi-Fi de Windows. No hay campo para ingresar una IP en el login. **El celular y la PC deben estar en la misma red y Spring Boot debe permanecer ejecutándose.** Para comprobar la conectividad, abra desde el navegador del celular `http://192.168.137.1:8081/api/auth/login`. El firewall de Windows puede requerir permitir conexiones entrantes al puerto 8081 en redes privadas.

### Sincronización de préstamos y devoluciones

Los cambios se guardan exclusivamente en PostgreSQL por Spring Boot. Al volver a **Mis préstamos** en el celular, la app vuelve a consultar el servidor. Con la pantalla abierta se actualiza automáticamente cada **5 segundos** si está visible; también puede tocar **Actualizar** o deslizar hacia abajo para consultar inmediatamente. Las devoluciones modifican el estado de cada libro en el detalle; los préstamos nuevos aparecen en la lista del usuario de su cédula. Si el teléfono no tiene conexión con Spring Boot, **no puede consultar datos actualizados**, aunque el APK esté instalado correctamente.

## Probar los mensajes de error

1. Deje ambos campos vacíos → mensaje para completar credenciales.
2. Ingrese usuario o contraseña inválidos → el backend responde 401 y la app muestra error.
3. Apague el servidor de Spring Boot → error de conexión (sin inventar préstamos).
4. Use un usuario sin préstamos → mensaje de lista vacía.
5. Inicie con dos usuarios que tengan **diferentes** préstamos → cada uno debe visualizar únicamente los propios.
6. Toque cualquier préstamo → aparecerán sus libros con número de inventario y estado.
7. Cierre sesión → no podrá entrar a `/prestamos` hasta autenticarse.
8. Pruebe un token expirado → la app borrará la sesión y volverá al login.

## Integración con el backend de Biblioteca

El backend proporciona `GET /api/movil/prestamos` y `GET /api/movil/prestamos/{codp}`. Las consultas identifican al usuario por su token y obtienen el historial directamente de PostgreSQL, incluida la actualización de los detalles al devolver libros. Las respuestas llevan `Cache-Control: no-store` para impedir que un resultado antiguo se guarde en una caché HTTP.

**Nota de seguridad:** para una base de datos recién creada, `biblioteca.sql` no establece contraseñas. Existe un inicializador de cuentas de demostración, desactivado de forma predeterminada. Para habilitarlo temporalmente en Eclipse, configure en **Run Configurations > Environment** `BIBLIOTECA_DEMO_USUARIOS_ENABLED=true` y `BIBLIOTECA_DEMO_USUARIOS_CLAVE` con una contraseña segura de al menos 10 caracteres elegida por usted. No modifica contraseñas de cuentas existentes. Desactívelo tras la primera carga y no comparta contraseñas en las capturas de presentación.

## Limitación de verificación

Se comprobó la estructura de archivos y la sintaxis de TypeScript. No se ejecutaron en este entorno una compilación completa de Android/Ionic ni pruebas con PostgreSQL real. Para considerar el proyecto completamente validado, ejecute las pruebas indicadas en su PC.
