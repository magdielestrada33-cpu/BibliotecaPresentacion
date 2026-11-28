-- Proyecto Biblioteca

-- Personas y datos personales

CREATE TABLE IF NOT EXISTS personas (
    codper INTEGER PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL,
    ap VARCHAR(40),
    am VARCHAR(40),
    genero VARCHAR(1) NOT NULL,
    estado INTEGER NOT NULL,
    tipoper VARCHAR(1) NOT NULL,
    foto VARCHAR(40)
);

CREATE TABLE IF NOT EXISTS datos (
    ci INTEGER PRIMARY KEY,
    codper INTEGER NOT NULL UNIQUE,
    FOREIGN KEY (codper) REFERENCES personas(codper)
);

CREATE TABLE IF NOT EXISTS telefonos (
    codper INTEGER NOT NULL,
    numero VARCHAR(20) NOT NULL,
    PRIMARY KEY (codper, numero),
    FOREIGN KEY (codper) REFERENCES personas(codper)
);

-- Catálogo bibliotecario

CREATE TABLE IF NOT EXISTS areas (
    coda INTEGER PRIMARY KEY,
    nombre VARCHAR(40) NOT NULL,
    estado INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS tipos (
    codtipo INTEGER PRIMARY KEY,
    nombre VARCHAR(40) NOT NULL,
    estado INTEGER NOT NULL,
    sw INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS editoriales (
    code INTEGER PRIMARY KEY,
    nombre VARCHAR(40) NOT NULL,
    estado INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS textos (
    codt INTEGER PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    resumen VARCHAR(1000),
    isbn VARCHAR(20),
    edicion INTEGER,
    fechapub DATE,
    coda INTEGER NOT NULL,
    code INTEGER NOT NULL,
    estado INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (coda) REFERENCES areas(coda),
    FOREIGN KEY (code) REFERENCES editoriales(code)
);

CREATE TABLE IF NOT EXISTS tipotex (
    codt INTEGER NOT NULL,
    codtipo INTEGER NOT NULL,
    docum VARCHAR(200),
    PRIMARY KEY (codt, codtipo),
    FOREIGN KEY (codt) REFERENCES textos(codt),
    FOREIGN KEY (codtipo) REFERENCES tipos(codtipo)
);

CREATE TABLE IF NOT EXISTS autores (
    coda INTEGER PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL,
    ap VARCHAR(40),
    am VARCHAR(40),
    genero VARCHAR(1),
    estado INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS escriben (
    coda INTEGER NOT NULL,
    codt INTEGER NOT NULL,
    PRIMARY KEY (coda, codt),
    FOREIGN KEY (coda) REFERENCES autores(coda),
    FOREIGN KEY (codt) REFERENCES textos(codt)
);

CREATE TABLE IF NOT EXISTS usuarios (
    login VARCHAR(15) PRIMARY KEY,
    passwd VARCHAR(200) NOT NULL,
    estado INTEGER NOT NULL,
    codper INTEGER NOT NULL UNIQUE,
    FOREIGN KEY (codper) REFERENCES personas(codper)
);

CREATE TABLE IF NOT EXISTS ejemplares (
    codinv INTEGER PRIMARY KEY,
    disponible INTEGER NOT NULL,
    estado INTEGER NOT NULL,
    codt INTEGER NOT NULL,
    per_resp VARCHAR(15) NOT NULL,
    per_anula VARCHAR(15),
    FOREIGN KEY (codt) REFERENCES textos(codt),
    FOREIGN KEY (per_resp) REFERENCES usuarios(login),
    FOREIGN KEY (per_anula) REFERENCES usuarios(login)
);

CREATE TABLE IF NOT EXISTS mprestamo (
    codp INTEGER PRIMARY KEY,
    fecha DATE NOT NULL,
    fini DATE NOT NULL,
    ffin DATE NOT NULL,
    tipopres INTEGER NOT NULL,
    estado INTEGER NOT NULL,
    ci INTEGER NOT NULL,
    login VARCHAR(15) NOT NULL,
    FOREIGN KEY (ci) REFERENCES datos(ci),
    FOREIGN KEY (login) REFERENCES usuarios(login)
);

CREATE TABLE IF NOT EXISTS dprestamo (
    codp INTEGER NOT NULL,
    codinv INTEGER NOT NULL,
    estado INTEGER NOT NULL,
    PRIMARY KEY (codp, codinv),
    FOREIGN KEY (codp) REFERENCES mprestamo(codp),
    FOREIGN KEY (codinv) REFERENCES ejemplares(codinv)
);

CREATE TABLE IF NOT EXISTS mdevol (
    codd INTEGER PRIMARY KEY,
    fecha DATE NOT NULL,
    estado INTEGER NOT NULL,
    login VARCHAR(15) NOT NULL,
    codp INTEGER NOT NULL,
    FOREIGN KEY (login) REFERENCES usuarios(login),
    FOREIGN KEY (codp) REFERENCES mprestamo(codp)
);

CREATE TABLE IF NOT EXISTS ddevol (
    codd INTEGER NOT NULL,
    codinv INTEGER NOT NULL,
    PRIMARY KEY (codd, codinv),
    FOREIGN KEY (codd) REFERENCES mdevol(codd),
    FOREIGN KEY (codinv) REFERENCES ejemplares(codinv)
);

-- Usuarios y seguridad

CREATE TABLE IF NOT EXISTS roles (
    codr INTEGER PRIMARY KEY,
    nombre VARCHAR(40) NOT NULL,
    estado INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS rolusu (
    codr INTEGER NOT NULL,
    login VARCHAR(15) NOT NULL,
    PRIMARY KEY (codr, login),
    FOREIGN KEY (codr) REFERENCES roles(codr),
    FOREIGN KEY (login) REFERENCES usuarios(login)
);

CREATE TABLE IF NOT EXISTS menus (
    codm INTEGER PRIMARY KEY,
    nombre VARCHAR(40) NOT NULL,
    estado INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS procesos (
    codp INTEGER PRIMARY KEY,
    nombre VARCHAR(40) NOT NULL,
    enlace VARCHAR(60) NOT NULL,
    estado INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS rolme (
    codr INTEGER NOT NULL,
    codm INTEGER NOT NULL,
    PRIMARY KEY (codr, codm),
    FOREIGN KEY (codr) REFERENCES roles(codr),
    FOREIGN KEY (codm) REFERENCES menus(codm)
);

CREATE TABLE IF NOT EXISTS mepro (
    codm INTEGER NOT NULL,
    codp INTEGER NOT NULL,
    PRIMARY KEY (codm, codp),
    FOREIGN KEY (codm) REFERENCES menus(codm),
    FOREIGN KEY (codp) REFERENCES procesos(codp)
);

-- Datos iniciales

INSERT INTO personas (codper, nombre, ap, am, genero, estado, tipoper, foto) VALUES
(1, 'Magdiel', 'Estrada', NULL, 'M', 1, 'A', NULL),
(2, 'Ana', 'Flores', 'Rojas', 'F', 1, 'A', NULL),
(3, 'Carlos', 'Mendez', 'Lopez', 'M', 1, 'A', NULL),
(4, 'Maria', 'Vargas', 'Ruiz', 'F', 1, 'A', NULL),
(5, 'Luis', 'Cruz', 'Soto', 'M', 1, 'A', NULL),
(6, 'Daniela', 'Romero', 'Diaz', 'F', 1, 'P', NULL),
(7, 'Jorge', 'Alfaro', 'Perez', 'M', 1, 'P', NULL),
(8, 'Camila', 'Torrez', 'Mamani', 'F', 1, 'P', NULL),
(9, 'Pedro', 'Rojas', 'Flores', 'M', 1, 'A', NULL),
(10, 'Lucia', 'Mamani', 'Cruz', 'F', 1, 'P', NULL),
(11, 'Diego', 'Sanchez', 'Vega', 'M', 1, 'A', NULL),
(12, 'Valeria', 'Lopez', 'Arce', 'F', 1, 'P', NULL),
(13, 'Marco', 'Rivera', 'Diaz', 'M', 1, 'A', NULL),
(14, 'Paola', 'Guzman', 'Rios', 'F', 1, 'P', NULL),
(15, 'Andres', 'Vargas', 'Lima', 'M', 1, 'A', NULL),
(16, 'Sofia', 'Paredes', 'Mendez', 'F', 1, 'P', NULL),
(17, 'Ruben', 'Castro', 'Molina', 'M', 1, 'A', NULL),
(18, 'Elena', 'Torres', 'Soto', 'F', 1, 'P', NULL),
(19, 'Miguel', 'Aguilar', 'Rojas', 'M', 1, 'A', NULL),
(20, 'Carla', 'Navarro', 'Perez', 'F', 1, 'P', NULL) ON CONFLICT DO NOTHING;

INSERT INTO datos (ci, codper) VALUES
(1115522, 1), (7221001, 2), (7221002, 3), (7221003, 4), (7221004, 5),
(7221005, 6), (7221006, 7), (7221007, 8), (7221008, 9), (7221009, 10),
(7221010, 11), (7221011, 12), (7221012, 13), (7221013, 14), (7221014, 15),
(7221015, 16), (7221016, 17), (7221017, 18), (7221018, 19), (7221019, 20) ON CONFLICT DO NOTHING;

INSERT INTO telefonos (codper, numero) VALUES
(1, '72900111'), (1, '46600111'), (2, '72900222'), (3, '72900333'),
(4, '72900444'), (5, '72900555'), (6, '72900666'), (7, '72900777'),
(8, '72900888'), (9, '72900999'), (10, '72901010'), (11, '72901111'),
(12, '72901212'), (13, '72901313'), (14, '72901414'), (15, '72901515'),
(16, '72901616'), (17, '72901717'), (18, '72901818'), (19, '72901919'), (20, '72902020') ON CONFLICT DO NOTHING;

-- Áreas
INSERT INTO areas (coda, nombre, estado) VALUES
(1, 'Informática', 1), (2, 'Matemáticas', 1), (3, 'Física', 1), (4, 'Química', 1),
(5, 'Administración', 1), (6, 'Economía', 1), (7, 'Derecho', 1), (8, 'Medicina', 1),
(9, 'Historia', 1), (10, 'Literatura', 1), (11, 'Geografía', 1), (12, 'Biología', 0) ON CONFLICT DO NOTHING;

-- Tipos
INSERT INTO tipos (codtipo, nombre, estado, sw) VALUES
(1, 'Libro impreso', 1, 0), (2, 'Libro digital', 1, 1), (3, 'Revista impresa', 1, 0),
(4, 'Revista digital', 1, 1), (5, 'Tesis impresa', 1, 0), (6, 'Tesis digital', 1, 1),
(7, 'Manual', 1, 0), (8, 'Guía digital', 1, 1), (9, 'Periódico', 1, 0),
(10, 'Monografía', 1, 0), (11, 'Artículo digital', 1, 1), (12, 'Memoria', 0, 0) ON CONFLICT DO NOTHING;

-- Editoriales
INSERT INTO editoriales (code, nombre, estado) VALUES
(1, 'Pearson', 1), (2, 'McGraw-Hill', 1), (3, 'Alfaomega', 1), (4, 'Springer', 1),
(5, 'O''Reilly Media', 1), (6, 'Planeta', 1), (7, 'Santillana', 1), (8, 'Anaya', 1),
(9, 'Oxford', 1), (10, 'Cambridge', 1), (11, 'Limusa', 1), (12, 'Editorial Universitaria', 0) ON CONFLICT DO NOTHING;

-- Autores
INSERT INTO autores (coda, nombre, ap, am, genero, estado) VALUES
(1, 'Gabriel', 'García', 'Márquez', 'M', 1), (2, 'Isabel', 'Allende', 'Llona', 'F', 1),
(3, 'Mario', 'Vargas', 'Llosa', 'M', 1), (4, 'Julio', 'Cortázar', NULL, 'M', 1),
(5, 'Jorge Luis', 'Borges', NULL, 'M', 1), (6, 'Laura', 'Esquivel', 'Valdés', 'F', 1),
(7, 'Paulo', 'Coelho', NULL, 'M', 1), (8, 'Stephen', 'Hawking', NULL, 'M', 1),
(9, 'Carl', 'Sagan', NULL, 'M', 1), (10, 'Jane', 'Austen', NULL, 'F', 1),
(11, 'Virginia', 'Woolf', NULL, 'F', 1), (12, 'George', 'Orwell', NULL, 'M', 1),
(13, 'Alan', 'Turing', NULL, 'M', 1), (14, 'Donald', 'Knuth', NULL, 'M', 1),
(15, 'Robert', 'Martin', 'Cecil', 'M', 1), (16, 'Barbara', 'Liskov', NULL, 'F', 1),
(17, 'Margaret', 'Hamilton', NULL, 'F', 1), (18, 'Niklaus', 'Wirth', NULL, 'M', 0) ON CONFLICT DO NOTHING;

-- Textos y relaciones
INSERT INTO textos (codt, titulo, resumen, isbn, edicion, fechapub, coda, code) VALUES
(1, 'Introducción a Bases de Datos', 'Texto de apoyo para bases de datos.', '978000000001', 2, '2024-01-15', 1, 3),
(2, 'Algoritmos y Programación', 'Fundamentos de programación y algoritmos.', '978000000002', 1, '2023-06-10', 1, 1),
(3, 'Cálculo Universitario', 'Texto introductorio de cálculo.', '978000000003', 3, '2022-03-20', 2, 2) ON CONFLICT DO NOTHING;

INSERT INTO tipotex (codt, codtipo, docum) VALUES
(1, 1, NULL), (1, 2, 'bases_datos.pdf'), (2, 1, NULL), (3, 1, NULL) ON CONFLICT DO NOTHING;

INSERT INTO escriben (coda, codt) VALUES
(13, 2), (14, 2), (15, 1), (1, 3) ON CONFLICT DO NOTHING;

INSERT INTO roles (codr, nombre, estado) VALUES
(1, 'ADMINISTRADOR', 1),
(2, 'BIBLIOTECARIO', 1),
(3, 'OPERADOR', 1),
(4, 'CONSULTA', 1) ON CONFLICT DO NOTHING;

-- Menús y procesos
INSERT INTO menus (codm, nombre, estado) VALUES
(1, 'Sistema', 1),
(2, 'Personas', 1),
(3, 'Catalogo', 1),
(4, 'Ejemplares', 1),
(5, 'Prestamos', 1),
(6, 'Devoluciones', 1),
(7, 'Clientes', 1),
(8, 'Reportes', 1),
(9, 'Configuracion', 1),
(10, 'Servicios', 1) ON CONFLICT DO NOTHING;

INSERT INTO procesos (codp, nombre, enlace, estado) VALUES
(1, 'Personal', '/personal', 1),
(2, 'Roles', '/roles', 1),
(3, 'Menus', '/menus', 1),
(4, 'Usuarios', '/usuarios', 1),
(5, 'Datos de Personas', '/personas', 1),
(6, 'Textos', '/textos', 1),
(7, 'Ejemplares', '/ejemplares', 1),
(8, 'Prestamos', '/prestamos', 1),
(9, 'Devoluciones', '/devoluciones', 1),
(10, 'Clientes', '/clientes', 1),
(11, 'Reportes', '/reportes', 1),
(12, 'Configuracion', '/configuracion', 1),
(13, 'Consultar Catalogo', '/catalogo', 1),
(14, 'Servicios', '/servicios', 1),
(15, 'Seguridad', '/seguridad', 1),
(16, 'Áreas', '/areas', 1),
(17, 'Editoriales', '/editoriales', 1),
(18, 'Tipos', '/tipos', 1),
(19, 'Autores', '/autores', 1) ON CONFLICT DO NOTHING;

INSERT INTO mepro (codm, codp) VALUES
(1, 1), (1, 2), (1, 3), (1, 4),
(2, 5),
(3, 6), (3, 13), (3, 16), (3, 17), (3, 18), (3, 19),
(4, 7),
(5, 8),
(6, 9),
(7, 10),
(8, 11),
(9, 12), (9, 15),
(10, 14) ON CONFLICT DO NOTHING;

INSERT INTO rolme (codr, codm) VALUES
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 6), (1, 7), (1, 8), (1, 9), (1, 10),
(2, 3), (2, 4), (2, 5), (2, 6), (2, 7), (2, 10),
(3, 5), (3, 6), (3, 7), (3, 10),
(4, 3), (4, 8) ON CONFLICT DO NOTHING;

-- Secuencias para identificadores
CREATE SEQUENCE IF NOT EXISTS biblioteca_seq_personas AS INTEGER;
CREATE SEQUENCE IF NOT EXISTS biblioteca_seq_areas AS INTEGER;
CREATE SEQUENCE IF NOT EXISTS biblioteca_seq_editoriales AS INTEGER;
CREATE SEQUENCE IF NOT EXISTS biblioteca_seq_tipos AS INTEGER;
CREATE SEQUENCE IF NOT EXISTS biblioteca_seq_autores AS INTEGER;

SELECT setval('biblioteca_seq_personas', GREATEST((SELECT COALESCE(MAX(codper), 0) FROM personas) + 1,
    (SELECT last_value FROM biblioteca_seq_personas)), false);
SELECT setval('biblioteca_seq_areas', GREATEST((SELECT COALESCE(MAX(coda), 0) FROM areas) + 1,
    (SELECT last_value FROM biblioteca_seq_areas)), false);
SELECT setval('biblioteca_seq_editoriales', GREATEST((SELECT COALESCE(MAX(code), 0) FROM editoriales) + 1,
    (SELECT last_value FROM biblioteca_seq_editoriales)), false);
SELECT setval('biblioteca_seq_tipos', GREATEST((SELECT COALESCE(MAX(codtipo), 0) FROM tipos) + 1,
    (SELECT last_value FROM biblioteca_seq_tipos)), false);
SELECT setval('biblioteca_seq_autores', GREATEST((SELECT COALESCE(MAX(coda), 0) FROM autores) + 1,
    (SELECT last_value FROM biblioteca_seq_autores)), false);

-- Consultas de verificación

-- Tablas
SELECT * FROM personas ORDER BY codper;
SELECT * FROM datos ORDER BY codper;
SELECT * FROM telefonos ORDER BY codper, numero;
SELECT * FROM areas ORDER BY coda;
SELECT * FROM tipos ORDER BY codtipo;
SELECT * FROM editoriales ORDER BY code;
SELECT * FROM textos ORDER BY codt;
SELECT * FROM tipotex ORDER BY codt, codtipo;
SELECT * FROM autores ORDER BY coda;
SELECT * FROM escriben ORDER BY codt, coda;
SELECT login, estado, codper FROM usuarios ORDER BY login;
SELECT * FROM ejemplares ORDER BY codinv;
SELECT * FROM mprestamo ORDER BY codp;
SELECT * FROM dprestamo ORDER BY codp, codinv;
SELECT * FROM mdevol ORDER BY codd;
SELECT * FROM ddevol ORDER BY codd, codinv;
SELECT * FROM roles ORDER BY codr;
SELECT * FROM rolusu ORDER BY login, codr;
SELECT * FROM menus ORDER BY codm;
SELECT * FROM rolme ORDER BY codr, codm;
SELECT * FROM procesos ORDER BY codp;
SELECT * FROM mepro ORDER BY codm, codp;

-- Personas y credenciales
SELECT p.codper, p.nombre, p.ap, p.am, p.tipoper, p.estado AS estado_persona,
       d.ci, u.login, u.estado AS estado_usuario
FROM personas p
LEFT JOIN datos d ON d.codper=p.codper
LEFT JOIN usuarios u ON u.codper=p.codper
ORDER BY p.codper;

-- Teléfonos
SELECT p.codper, p.nombre, p.ap, t.numero
FROM personas p LEFT JOIN telefonos t ON t.codper=p.codper
ORDER BY p.codper, t.numero;

-- Menús por usuario
SELECT u.login, r.codr, r.nombre AS rol, m.nombre AS menu,
       pr.nombre AS opcion, pr.enlace
FROM usuarios u
JOIN personas pe ON pe.codper=u.codper AND pe.estado=1
JOIN rolusu ru ON ru.login=u.login
JOIN roles r ON r.codr=ru.codr AND r.estado=1
JOIN rolme rm ON rm.codr=r.codr
JOIN menus m ON m.codm=rm.codm AND m.estado=1
JOIN mepro mp ON mp.codm=m.codm
JOIN procesos pr ON pr.codp=mp.codp AND pr.estado=1
WHERE u.estado=1
ORDER BY u.login, r.codr, m.codm, pr.codp;

-- Estado de módulos
SELECT 'AREAS' AS modulo, estado, count(*) AS cantidad FROM areas GROUP BY estado
UNION ALL SELECT 'EDITORIALES', estado, count(*) FROM editoriales GROUP BY estado
UNION ALL SELECT 'TIPOS', estado, count(*) FROM tipos GROUP BY estado
UNION ALL SELECT 'AUTORES', estado, count(*) FROM autores GROUP BY estado
ORDER BY modulo, estado;

-- Relaciones bibliográficas
SELECT t.codt, t.titulo, a.nombre AS area, e.nombre AS editorial,
       au.nombre || ' ' || COALESCE(au.ap,'') AS autor
FROM textos t
JOIN areas a ON a.coda=t.coda
JOIN editoriales e ON e.code=t.code
LEFT JOIN escriben es ON es.codt=t.codt
LEFT JOIN autores au ON au.coda=es.coda
ORDER BY t.codt, autor;


-- Funciones faltantes del proyecto completo. Actualización no destructiva.
ALTER TABLE textos ADD COLUMN IF NOT EXISTS estado INTEGER NOT NULL DEFAULT 1;

CREATE SEQUENCE IF NOT EXISTS biblioteca_seq_textos AS INTEGER;
CREATE SEQUENCE IF NOT EXISTS biblioteca_seq_mprestamo AS INTEGER;
CREATE SEQUENCE IF NOT EXISTS biblioteca_seq_mdevol AS INTEGER;
CREATE SEQUENCE IF NOT EXISTS biblioteca_seq_roles AS INTEGER;
CREATE SEQUENCE IF NOT EXISTS biblioteca_seq_menus AS INTEGER;
SELECT setval('biblioteca_seq_textos', GREATEST((SELECT COALESCE(MAX(codt),0)+1 FROM textos), (SELECT last_value FROM biblioteca_seq_textos)), false);
SELECT setval('biblioteca_seq_mprestamo', GREATEST((SELECT COALESCE(MAX(codp),0)+1 FROM mprestamo), (SELECT last_value FROM biblioteca_seq_mprestamo)), false);
SELECT setval('biblioteca_seq_mdevol', GREATEST((SELECT COALESCE(MAX(codd),0)+1 FROM mdevol), (SELECT last_value FROM biblioteca_seq_mdevol)), false);
SELECT setval('biblioteca_seq_roles', GREATEST((SELECT COALESCE(MAX(codr),0)+1 FROM roles), (SELECT last_value FROM biblioteca_seq_roles)), false);
SELECT setval('biblioteca_seq_menus', GREATEST((SELECT COALESCE(MAX(codm),0)+1 FROM menus), (SELECT last_value FROM biblioteca_seq_menus)), false);

-- Procesos del administrador para gestionar asignaciones (B-17, B-18 y B-19).
INSERT INTO procesos(codp,nombre,enlace,estado) VALUES
(20, 'Asignar Procesos', '/asignar-procesos', 1),
(21, 'Asignar Menús', '/asignar-menus', 1),
(22, 'Asignar Roles', '/asignar-roles', 1),
(23, 'Anular Devolución', '/anular-devoluciones', 1)
ON CONFLICT (codp) DO NOTHING;
INSERT INTO mepro(codm,codp) VALUES (1,20),(1,21),(1,22),(6,23) ON CONFLICT DO NOTHING;

-- Índices útiles para consultas y seguridad; no se alteran registros existentes.
CREATE INDEX IF NOT EXISTS ix_ejemplares_codt ON ejemplares(codt);
CREATE INDEX IF NOT EXISTS ix_mprestamo_ci ON mprestamo(ci);
CREATE INDEX IF NOT EXISTS ix_dprestamo_estado ON dprestamo(estado);
CREATE INDEX IF NOT EXISTS ix_escriben_codt ON escriben(codt);


-- ================================================================
-- ACTUALIZACION OPCIONAL DE DEMOSTRACION (WEB Y APP MOVIL)
-- ================================================================
-- SI YA EJECUTO LA BASE ORIGINAL: ejecutar SOLO desde el BEGIN
-- siguiente hasta el COMMIT de esta seccion, después de respaldar.
-- Si ya cargo 10 prestamos por usuario, NO se duplican:
-- solo se agregan los necesarios para llegar a CINCO en total.
-- Las personas sin LOGIN no pueden entrar a la aplicación móvil.
-- Se utilizan INSERT y SELECT, sin borrar usuarios o prestamos reales.
-- Estos datos son ficticios y se usan únicamente para la presentación.
BEGIN;

-- Completar una segunda página de roles y menús sin duplicar nombres.
INSERT INTO roles (codr, nombre, estado)
SELECT (SELECT COALESCE(MAX(codr),0) FROM roles) + n.numero,
       'ROL DEMO ' || LPAD(n.numero::text,2,'0'), 1
FROM (VALUES (1),(2),(3),(4),(5),(6),(7),(8),(9),(10)) AS n(numero)
WHERE NOT EXISTS (SELECT 1 FROM roles r WHERE r.nombre = 'ROL DEMO ' || LPAD(n.numero::text,2,'0'))
ON CONFLICT DO NOTHING;

INSERT INTO menus (codm, nombre, estado)
SELECT (SELECT COALESCE(MAX(codm),0) FROM menus) + n.numero,
       'MENÚ DEMO ' || LPAD(n.numero::text,2,'0'), 1
FROM (VALUES (1),(2),(3),(4),(5),(6),(7),(8),(9),(10)) AS n(numero)
WHERE NOT EXISTS (SELECT 1 FROM menus m WHERE m.nombre = 'MENÚ DEMO ' || LPAD(n.numero::text,2,'0'))
ON CONFLICT DO NOTHING;

-- Textos de demostración: se conservan los títulos y ejemplares reales.
INSERT INTO textos (codt, titulo, resumen, isbn, edicion, fechapub, coda, code, estado)
SELECT (SELECT COALESCE(MAX(codt),0) FROM textos) + n.numero,
       'Texto de demostración ' || LPAD(n.numero::text,2,'0'),
       'Texto ficticio para comprobar el paginador del catálogo',
       '99000000' || LPAD(n.numero::text,4,'0'),
       1, CURRENT_DATE, a.coda, e.code, 1
FROM (VALUES (1),(2),(3),(4),(5),(6),(7),(8),(9),(10),(11),(12)) AS n(numero)
CROSS JOIN (SELECT coda FROM areas WHERE estado=1 ORDER BY coda LIMIT 1) a
CROSS JOIN (SELECT code FROM editoriales WHERE estado=1 ORDER BY code LIMIT 1) e
WHERE NOT EXISTS (SELECT 1 FROM textos t WHERE t.titulo = 'Texto de demostración ' || LPAD(n.numero::text,2,'0'))
ON CONFLICT DO NOTHING;

INSERT INTO tipotex(codt,codtipo,docum)
SELECT t.codt, tp.codtipo, NULL
FROM textos t
CROSS JOIN (SELECT codtipo FROM tipos WHERE estado=1 ORDER BY codtipo LIMIT 1) tp
WHERE t.titulo LIKE 'Texto de demostración %'
ON CONFLICT DO NOTHING;

-- Marcar préstamos ficticios; compatible con los de versiones anteriores.
CREATE TABLE IF NOT EXISTS biblioteca_demo_prestamos (
  login VARCHAR(15) NOT NULL,
  numero INTEGER NOT NULL CHECK (numero BETWEEN 1 AND 10),
  codp INTEGER NOT NULL UNIQUE REFERENCES mprestamo(codp),
  codinv INTEGER NOT NULL UNIQUE REFERENCES ejemplares(codinv),
  PRIMARY KEY(login,numero)
);

-- 12 ejemplares libres de demostración, para comprobar el paginador.
CREATE TABLE IF NOT EXISTS biblioteca_demo_ejemplares (
  numero INTEGER PRIMARY KEY,
  codinv INTEGER NOT NULL UNIQUE REFERENCES ejemplares(codinv)
);
CREATE TEMP TABLE nuevos_ejemplares_demo ON COMMIT DROP AS
SELECT n.numero,
       (SELECT COALESCE(MAX(codinv),0) FROM ejemplares) + n.numero AS codinv,
       (SELECT codt FROM textos WHERE estado=1 ORDER BY codt LIMIT 1) AS codt,
       (SELECT login FROM usuarios WHERE estado=1 ORDER BY login LIMIT 1) AS responsable
FROM (VALUES (1),(2),(3),(4),(5),(6),(7),(8),(9),(10),(11),(12)) AS n(numero)
WHERE NOT EXISTS (SELECT 1 FROM biblioteca_demo_ejemplares b WHERE b.numero=n.numero)
  AND EXISTS (SELECT 1 FROM usuarios WHERE estado=1)
  AND EXISTS (SELECT 1 FROM textos WHERE estado=1);

INSERT INTO ejemplares(codinv,disponible,estado,codt,per_resp)
SELECT codinv,1,1,codt,responsable FROM nuevos_ejemplares_demo;
INSERT INTO biblioteca_demo_ejemplares(numero,codinv)
SELECT numero,codinv FROM nuevos_ejemplares_demo;

-- Crear SOLO los préstamos que falten para llegar a 5 por cuenta activa.
-- Cada préstamo nuevo tiene SU PROPIO ejemplar; no se ocupa uno real.
-- Se toma la cantidad que el usuario YA tiene en mprestamo (real + demo).
CREATE TEMP TABLE nuevos_prestamos_demo ON COMMIT DROP AS
SELECT u.login, d.ci,
       n.numero + COALESCE((SELECT MAX(b.numero) FROM biblioteca_demo_prestamos b WHERE b.login=u.login),0) AS numero,
       (SELECT COALESCE(MAX(codp),0) FROM mprestamo)
            + ROW_NUMBER() OVER (ORDER BY u.login,n.numero) AS codp,
       (SELECT COALESCE(MAX(codinv),0) FROM ejemplares)
            + ROW_NUMBER() OVER (ORDER BY u.login,n.numero) AS codinv,
       (SELECT codt FROM textos WHERE estado=1 ORDER BY codt LIMIT 1) AS codt
FROM usuarios u
JOIN personas pe ON pe.codper=u.codper
JOIN datos d ON d.codper=pe.codper
CROSS JOIN (VALUES (1),(2),(3),(4),(5)) AS n(numero)
WHERE u.estado=1 AND pe.estado=1
  AND n.numero <= 5 - (SELECT COUNT(*) FROM mprestamo mp WHERE mp.ci=d.ci)
  AND EXISTS (SELECT 1 FROM textos WHERE estado=1);

INSERT INTO ejemplares(codinv,disponible,estado,codt,per_resp)
SELECT codinv,0,1,codt,login FROM nuevos_prestamos_demo;

INSERT INTO mprestamo(codp,fecha,fini,ffin,tipopres,estado,ci,login)
SELECT codp,CURRENT_DATE,CURRENT_DATE,CURRENT_DATE+14,1,1,ci,login
FROM nuevos_prestamos_demo;

INSERT INTO dprestamo(codp,codinv,estado)
SELECT codp,codinv,1 FROM nuevos_prestamos_demo;

INSERT INTO biblioteca_demo_prestamos(login,numero,codp,codinv)
SELECT login,numero,codp,codinv FROM nuevos_prestamos_demo;

-- Mantener las secuencias alineadas para nuevos préstamos, textos y roles.
SELECT setval('biblioteca_seq_roles', GREATEST((SELECT COALESCE(MAX(codr),0)+1 FROM roles), (SELECT last_value FROM biblioteca_seq_roles)), false);
SELECT setval('biblioteca_seq_menus', GREATEST((SELECT COALESCE(MAX(codm),0)+1 FROM menus), (SELECT last_value FROM biblioteca_seq_menus)), false);
SELECT setval('biblioteca_seq_textos', GREATEST((SELECT COALESCE(MAX(codt),0)+1 FROM textos), (SELECT last_value FROM biblioteca_seq_textos)), false);
SELECT setval('biblioteca_seq_mprestamo', GREATEST((SELECT COALESCE(MAX(codp),0)+1 FROM mprestamo), (SELECT last_value FROM biblioteca_seq_mprestamo)), false);
COMMIT;

-- Consulta final: ver quiénes pueden iniciar sesión y cuántos préstamos tienen.
SELECT u.login, COUNT(mp.codp) AS cantidad_prestamos
FROM usuarios u
JOIN personas pe ON pe.codper=u.codper
JOIN datos d ON d.codper=pe.codper
LEFT JOIN mprestamo mp ON mp.ci=d.ci
WHERE u.estado=1 AND pe.estado=1
GROUP BY u.login ORDER BY u.login;
