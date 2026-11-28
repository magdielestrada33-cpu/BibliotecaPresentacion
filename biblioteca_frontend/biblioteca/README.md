# Sistema de Control e Inventario Bibliotecario – Frontend

Aplicación en **Angular 20 con componentes standalone**, organizada en las carpetas originales `core`, `shared` y `features`.

## Ejecutar

1. Abrir esta carpeta `biblioteca` en Visual Studio Code.
2. Ejecutar `npm install`.
3. Ejecutar `ng serve` o `npm start`.
4. Abrir `http://localhost:4200`.

El backend debe estar activo en el puerto 8081. **Para cambiar la dirección del servidor, modificar exclusivamente `src/environments/environment.ts`.** La nueva URL se aplica a los servicios HTTP, al interceptor y a las fotografías.

## Pantallas

Contiene las pantallas de las presentaciones 1–4 y las restantes del PDF: usuarios, áreas, editoriales, tipos, autores, textos, ejemplares, préstamos, devoluciones, anulación de devoluciones, roles, menús, asignaciones de procesos/menús/roles y búsqueda/visualización del catálogo digital.

La búsqueda digital es pública, tal como se presenta en la guía. Para las gestiones es necesario iniciar sesión, elegir un rol y tener sus permisos configurados en PostgreSQL. El control de permisos es del backend, no solo del menú Angular.

## Inicio de sesión

La base de datos no incluye contraseñas en texto claro. Si es la primera vez que se instala, active temporalmente las variables `BIBLIOTECA_DEMO_USUARIOS_ENABLED=true` y `BIBLIOTECA_DEMO_USUARIOS_CLAVE` con una clave propia de al menos 10 caracteres en las variables de entorno de Eclipse. Después de crear las cuentas, desactive la opción. No se modifican las contraseñas existentes.

La carpeta original y las rutas de los componentes existentes fueron conservadas.

## Documentos digitales y cambios de versión

Los PDF que se suben desde **Gestión Textos** se guardan físicamente en
`biblioteca_backend/biblioteca/uploads/documentos/` (ruta relativa al directorio
desde el que se ejecuta Spring Boot). PostgreSQL solo almacena el nombre
del archivo en `tipotex.docum`. **Antes de sustituir una instalación existente,
haga una copia de esa carpeta, de `uploads/fotos/` y de la base de datos**, y copie los documentos
subidos al directorio equivalente de la nueva versión. Si no se conservan los
archivos, aparecerá un mensaje de PDF inexistente aunque la fila de SQL permanezca.

En la pantalla **Buscar Ejemplares** los PDF se descargan mediante HttpClient
como datos binarios y se visualizan mediante un objeto Blob local del navegador;
esto evita que las cabeceras de seguridad para marcos de otros orígenes bloqueen
la visualización. La vista informa cuando un PDF no está disponible.
