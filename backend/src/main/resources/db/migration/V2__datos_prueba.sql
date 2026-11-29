-- Contraseña de todos los usuarios de prueba: Biblio123*
SET @hash = '$2a$10$PmHDdXBK7XyfOa6WBdyyyOj//aZyWVro6yfVnlExrrooad1D4lgrm';

INSERT INTO roles (id, nombre) VALUES
(1, 'ADMIN'), (2, 'BIBLIOTECARIO'), (3, 'LECTOR');

INSERT INTO usuarios (id, nombre, email, password, telefono, activo, rol_id) VALUES
(1,  'Administrador General', 'admin@bibliotec.com',          @hash, '9510000001', TRUE, 1),
(2,  'Laura Martínez',        'biblio@bibliotec.com',         @hash, '9510000002', TRUE, 2),
(3,  'Carlos Hernández',      'lector@bibliotec.com',         @hash, '9510000003', TRUE, 3),
(4,  'Ana López',             'ana.lopez@bibliotec.com',      @hash, '9510000004', TRUE, 3),
(5,  'Miguel Ramírez',        'miguel.ramirez@bibliotec.com', @hash, '9510000005', TRUE, 3),
(6,  'Sofía Cruz',            'sofia.cruz@bibliotec.com',     @hash, '9510000006', TRUE, 3),
(7,  'Diego Torres',          'diego.torres@bibliotec.com',   @hash, '9510000007', TRUE, 3),
(8,  'Valeria Ortiz',         'valeria.ortiz@bibliotec.com',  @hash, '9510000008', TRUE, 3),
(9,  'Jorge Sánchez',         'jorge.sanchez@bibliotec.com',  @hash, '9510000009', TRUE, 3),
(10, 'Fernanda Gómez',        'fernanda.gomez@bibliotec.com', @hash, '9510000010', TRUE, 3),
(11, 'Luis Morales',          'luis.morales@bibliotec.com',   @hash, '9510000011', TRUE, 3),
(12, 'Paola Reyes',           'paola.reyes@bibliotec.com',    @hash, '9510000012', TRUE, 3);

INSERT INTO autores (id, nombre, nacionalidad) VALUES
(1,  'Gabriel García Márquez', 'Colombia'),
(2,  'Octavio Paz',            'México'),
(3,  'Juan Rulfo',             'México'),
(4,  'Mario Vargas Llosa',     'Perú'),
(5,  'Julio Cortázar',         'Argentina'),
(6,  'Jorge Luis Borges',      'Argentina'),
(7,  'Isabel Allende',         'Chile'),
(8,  'Laura Esquivel',         'México'),
(9,  'Miguel de Cervantes',    'España'),
(10, 'Ernesto Sabato',         'Argentina'),
(11, 'Mariano Azuela',         'México'),
(12, 'Carlos Fuentes',         'México');

INSERT INTO libros (id, titulo, isbn, categoria, anio, ejemplares_totales, ejemplares_disponibles) VALUES
(1,  'Cien años de soledad',              '978-0000000001', 'Novela',  1967, 3, 3),
(2,  'El laberinto de la soledad',        '978-0000000002', 'Ensayo',  1950, 3, 3),
(3,  'Pedro Páramo',                      '978-0000000003', 'Novela',  1955, 3, 3),
(4,  'La ciudad y los perros',            '978-0000000004', 'Novela',  1963, 3, 2),
(5,  'Rayuela',                           '978-0000000005', 'Novela',  1963, 3, 2),
(6,  'Ficciones',                         '978-0000000006', 'Cuento',  1944, 3, 2),
(7,  'La casa de los espíritus',          '978-0000000007', 'Novela',  1982, 3, 2),
(8,  'Como agua para chocolate',          '978-0000000008', 'Novela',  1989, 3, 2),
(9,  'Don Quijote de la Mancha',          '978-0000000009', 'Clásico', 1605, 3, 2),
(10, 'El túnel',                          '978-0000000010', 'Novela',  1948, 3, 2),
(11, 'Los de abajo',                      '978-0000000011', 'Novela',  1915, 3, 3),
(12, 'Aura',                              '978-0000000012', 'Novela',  1962, 3, 2),
(13, 'El Aleph',                          '978-0000000013', 'Cuento',  1949, 3, 3),
(14, 'Crónica de una muerte anunciada',   '978-0000000014', 'Novela',  1981, 3, 3),
(15, 'El amor en los tiempos del cólera', '978-0000000015', 'Novela',  1985, 3, 3);

INSERT INTO libro_autor (libro_id, autor_id) VALUES
(1, 1), (2, 2), (3, 3), (4, 4), (5, 5), (6, 6), (7, 7), (8, 8),
(9, 9), (10, 10), (11, 11), (12, 12), (13, 6), (14, 1), (15, 1);

INSERT INTO prestamos (id, usuario_id, libro_id, fecha_prestamo, fecha_limite, fecha_devolucion, estado) VALUES
(1,  3,  1,  '2026-11-01', '2026-11-15', '2026-11-12', 'DEVUELTO'),
(2,  4,  2,  '2026-11-03', '2026-11-17', '2026-11-16', 'DEVUELTO'),
(3,  5,  3,  '2026-11-05', '2026-11-19', '2026-11-18', 'DEVUELTO'),
(4,  6,  4,  '2026-10-20', '2026-11-03', NULL,         'VENCIDO'),
(5,  7,  5,  '2026-10-25', '2026-11-08', NULL,         'VENCIDO'),
(6,  8,  6,  '2026-11-20', '2026-12-04', NULL,         'ACTIVO'),
(7,  9,  7,  '2026-11-22', '2026-12-06', NULL,         'ACTIVO'),
(8,  10, 8,  '2026-11-24', '2026-12-08', NULL,         'ACTIVO'),
(9,  3,  9,  '2026-11-25', '2026-12-09', NULL,         'ACTIVO'),
(10, 11, 10, '2026-11-26', '2026-12-10', NULL,         'ACTIVO'),
(11, 12, 11, '2026-11-10', '2026-11-24', '2026-11-23', 'DEVUELTO'),
(12, 4,  12, '2026-11-27', '2026-12-11', NULL,         'ACTIVO');