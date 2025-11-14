-- Script de datos de prueba para Mesa de Servicios HUSRT
-- Basado en la imagen de casos reales

USE mesa_servicios_husrt;

-- =====================================================
-- 1. ACTUALIZAR CONTRASEÑA DEL ADMIN
-- Nueva contraseña: HusrtAdmin2025!
-- =====================================================
UPDATE usuarios
SET contrasena = '$2a$10$x8PpPgq0ic9K7mWZ6vAJRuHJ1OpeKUH12brZCjZ.FsWb08EwF/Y9e'
WHERE codigo = 'admin';

-- =====================================================
-- 2. LIMPIAR DATOS EXISTENTES
-- =====================================================

-- Eliminar seguimientos
DELETE FROM seguimientos;

-- Eliminar asignaciones
DELETE FROM asignaciones_casos;
DELETE FROM caso_asignaciones;

-- Eliminar archivos adjuntos
DELETE FROM archivos_adjuntos;

-- Eliminar notificaciones
DELETE FROM notificaciones;

-- Eliminar logs
DELETE FROM logs_auditoria;
DELETE FROM caso_logs;

-- Eliminar casos y sus datos de formatos
DELETE FROM casos_datos_formatos;
DELETE FROM casos;

-- Eliminar usuarios (excepto admin)
DELETE FROM usuarios WHERE codigo != 'admin';

-- Reiniciar auto_increment
ALTER TABLE casos AUTO_INCREMENT = 64223;
ALTER TABLE usuarios AUTO_INCREMENT = 2;

-- =====================================================
-- 3. CREAR ÁREAS ADICIONALES
-- =====================================================

-- Verificar si existen y crear solo si no existen
INSERT INTO areas (nombre, descripcion, area_padre_id, gestiona_solicitudes, activo)
SELECT * FROM (SELECT 'Talento Humano' as nombre, 'Gestión del recurso humano' as descripcion, 1 as area_padre_id, 1 as gestiona_solicitudes, 1 as activo) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE nombre = 'Talento Humano') LIMIT 1;

INSERT INTO areas (nombre, descripcion, area_padre_id, gestiona_solicitudes, activo)
SELECT * FROM (SELECT 'Auditoría de Cuentas' as nombre, 'Auditoría de facturación y cuentas' as descripcion, 1 as area_padre_id, 1 as gestiona_solicitudes, 1 as activo) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE nombre = 'Auditoría de Cuentas') LIMIT 1;

INSERT INTO areas (nombre, descripcion, area_padre_id, gestiona_solicitudes, activo)
SELECT * FROM (SELECT 'Piso2 Salas de Cirugía' as nombre, 'Salas de cirugía piso 2' as descripcion, 1 as area_padre_id, 1 as gestiona_solicitudes, 1 as activo) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE nombre = 'Piso2 Salas de Cirugía') LIMIT 1;

INSERT INTO areas (nombre, descripcion, area_padre_id, gestiona_solicitudes, activo)
SELECT * FROM (SELECT 'Admisiones Urgencias' as nombre, 'Admisiones del área de urgencias' as descripcion, 1 as area_padre_id, 1 as gestiona_solicitudes, 1 as activo) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE nombre = 'Admisiones Urgencias') LIMIT 1;

INSERT INTO areas (nombre, descripcion, area_padre_id, gestiona_solicitudes, activo)
SELECT * FROM (SELECT 'Piso2 UCI Neonatal' as nombre, 'UCI Neonatal piso 2' as descripcion, 1 as area_padre_id, 1 as gestiona_solicitudes, 1 as activo) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE nombre = 'Piso2 UCI Neonatal') LIMIT 1;

INSERT INTO areas (nombre, descripcion, area_padre_id, gestiona_solicitudes, activo)
SELECT * FROM (SELECT 'UMI' as nombre, 'Unidad de Medicina Interna' as descripcion, 1 as area_padre_id, 1 as gestiona_solicitudes, 1 as activo) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE nombre = 'UMI') LIMIT 1;

INSERT INTO areas (nombre, descripcion, area_padre_id, gestiona_solicitudes, activo)
SELECT * FROM (SELECT 'Seguimiento a Programas' as nombre, 'Seguimiento y control de programas' as descripcion, 1 as area_padre_id, 1 as gestiona_solicitudes, 1 as activo) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE nombre = 'Seguimiento a Programas') LIMIT 1;

INSERT INTO areas (nombre, descripcion, area_padre_id, gestiona_solicitudes, activo)
SELECT * FROM (SELECT 'Neurofisiología' as nombre, 'Área de neurofisiología' as descripcion, 1 as area_padre_id, 1 as gestiona_solicitudes, 1 as activo) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE nombre = 'Neurofisiología') LIMIT 1;

INSERT INTO areas (nombre, descripcion, area_padre_id, gestiona_solicitudes, activo)
SELECT * FROM (SELECT 'Piso4 UCI Adulto' as nombre, 'UCI Adulto piso 4' as descripcion, 1 as area_padre_id, 1 as gestiona_solicitudes, 1 as activo) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE nombre = 'Piso4 UCI Adulto') LIMIT 1;

INSERT INTO areas (nombre, descripcion, area_padre_id, gestiona_solicitudes, activo)
SELECT * FROM (SELECT 'Expansión Urgencias' as nombre, 'Expansión del área de urgencias' as descripcion, 1 as area_padre_id, 1 as gestiona_solicitudes, 1 as activo) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM areas WHERE nombre = 'Expansión Urgencias') LIMIT 1;

-- =====================================================
-- 4. CREAR CATEGORÍAS ADICIONALES
-- =====================================================

-- Obtener ID del área de Gestión de la Información para las categorías
SET @area_gestion_id = (SELECT id FROM areas WHERE nombre = 'Gestión de la Información' LIMIT 1);

INSERT INTO categorias (nombre, descripcion, area_id, activo)
SELECT * FROM (SELECT 'Soporte Profesional' as nombre, 'Soporte profesional especializado' as descripcion, @area_gestion_id as area_id, 1 as activo) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nombre = 'Soporte Profesional') LIMIT 1;

INSERT INTO categorias (nombre, descripcion, area_id, activo)
SELECT * FROM (SELECT 'Soporte Clínico' as nombre, 'Soporte técnico clínico' as descripcion, @area_gestion_id as area_id, 1 as activo) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nombre = 'Soporte Clínico') LIMIT 1;

INSERT INTO categorias (nombre, descripcion, area_id, activo)
SELECT * FROM (SELECT 'Disponibilidad' as nombre, 'Problemas de disponibilidad del sistema' as descripcion, @area_gestion_id as area_id, 1 as activo) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nombre = 'Disponibilidad') LIMIT 1;

INSERT INTO categorias (nombre, descripcion, area_id, activo)
SELECT * FROM (SELECT 'Soporte,Asignación, Configuración de Equipos Tecnológicos' as nombre, 'Soporte y configuración de equipos' as descripcion, @area_gestion_id as area_id, 1 as activo) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nombre = 'Soporte,Asignación, Configuración de Equipos Tecnológicos') LIMIT 1;

-- =====================================================
-- 5. CREAR USUARIOS CON NOMBRES REALES
-- =====================================================

-- Contraseña por defecto para todos: Husrt2025!
-- Hash: $2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a

-- Duvan Yesid Vargas Avendaño - Soporte Profesional
INSERT INTO usuarios (codigo, contrasena, correo, cedula, nombre_completo, perfil_id, area_id, servicio_id, activo)
VALUES ('DVA001', '$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a', 'dvargas@husrt.gov.co', '1053123456', 'Duvan Yesid Vargas Avendaño', 2, @area_gestion_id, 22, 1);

-- Laura Catalina Cetina Natale - Solicitante
INSERT INTO usuarios (codigo, contrasena, correo, cedula, nombre_completo, perfil_id, area_id, servicio_id, activo)
VALUES ('LCC001', '$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a', 'lcetina@husrt.gov.co', '1053223456', 'Laura Catalina Cetina Natale', 1, (SELECT id FROM areas WHERE nombre = 'Talento Humano' LIMIT 1), 23, 1);

-- Sandra Milena Vargas Fonseca - Solicitante
INSERT INTO usuarios (codigo, contrasena, correo, cedula, nombre_completo, perfil_id, area_id, servicio_id, activo)
VALUES ('SMV001', '$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a', 'svargas@husrt.gov.co', '1053323456', 'Sandra Milena Vargas Fonseca', 1, (SELECT id FROM areas WHERE nombre = 'Auditoría de Cuentas' LIMIT 1), 15, 1);

-- Paola Milena Lara Suárez - Soporte Profesional
INSERT INTO usuarios (codigo, contrasena, correo, cedula, nombre_completo, perfil_id, area_id, servicio_id, activo)
VALUES ('PML001', '$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a', 'plara@husrt.gov.co', '1053423456', 'Paola Milena Lara Suárez', 2, @area_gestion_id, 22, 1);

-- Diana Carolina Alarcon Contreras - Soporte Profesional
INSERT INTO usuarios (codigo, contrasena, correo, cedula, nombre_completo, perfil_id, area_id, servicio_id, activo)
VALUES ('DCA001', '$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a', 'dalarcon@husrt.gov.co', '1053523456', 'Diana Carolina Alarcon Contreras', 2, @area_gestion_id, 22, 1);

-- Lidia Yaneth Perez Rodriguez - Solicitante
INSERT INTO usuarios (codigo, contrasena, correo, cedula, nombre_completo, perfil_id, area_id, servicio_id, activo)
VALUES ('LYP001', '$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a', 'lyperez@husrt.gov.co', '1053623456', 'Lidia Yaneth Perez Rodriguez', 1, (SELECT id FROM areas WHERE nombre = 'Piso2 Salas de Cirugía' LIMIT 1), 4, 1);

-- Mayerly Sughey Quiroga Espitia - Soporte Profesional
INSERT INTO usuarios (codigo, contrasena, correo, cedula, nombre_completo, perfil_id, area_id, servicio_id, activo)
VALUES ('MSQ001', '$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a', 'mquiroga@husrt.gov.co', '1053723456', 'Mayerly Sughey Quiroga Espitia', 2, @area_gestion_id, 22, 1);

-- Jenny Paola Lizarazo - Solicitante
INSERT INTO usuarios (codigo, contrasena, correo, cedula, nombre_completo, perfil_id, area_id, servicio_id, activo)
VALUES ('JPL001', '$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a', 'jlizarazo@husrt.gov.co', '1053823456', 'Jenny Paola Lizarazo', 1, (SELECT id FROM areas WHERE nombre = 'UMI' LIMIT 1), 30, 1);

-- Natalia Ortiz Fandiño - Solicitante
INSERT INTO usuarios (codigo, contrasena, correo, cedula, nombre_completo, perfil_id, area_id, servicio_id, activo)
VALUES ('NOF001', '$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a', 'nortiz@husrt.gov.co', '1053923456', 'Natalia Ortiz Fandiño', 1, (SELECT id FROM areas WHERE nombre = 'Seguimiento a Programas' LIMIT 1), 23, 1);

-- =====================================================
-- 6. CREAR CASOS DE PRUEBA
-- =====================================================

-- Variables para IDs de usuarios
SET @usuario_duvan = (SELECT id FROM usuarios WHERE codigo = 'DVA001');
SET @usuario_laura = (SELECT id FROM usuarios WHERE codigo = 'LCC001');
SET @usuario_sandra = (SELECT id FROM usuarios WHERE codigo = 'SMV001');
SET @usuario_paola = (SELECT id FROM usuarios WHERE codigo = 'PML001');
SET @usuario_diana = (SELECT id FROM usuarios WHERE codigo = 'DCA001');
SET @usuario_lidia = (SELECT id FROM usuarios WHERE codigo = 'LYP001');
SET @usuario_mayerly = (SELECT id FROM usuarios WHERE codigo = 'MSQ001');
SET @usuario_jenny = (SELECT id FROM usuarios WHERE codigo = 'JPL001');
SET @usuario_natalia = (SELECT id FROM usuarios WHERE codigo = 'NOF001');

-- Variables para IDs de áreas
SET @area_talento_humano = (SELECT id FROM areas WHERE nombre = 'Talento Humano' LIMIT 1);
SET @area_auditoria = (SELECT id FROM areas WHERE nombre = 'Auditoría de Cuentas' LIMIT 1);
SET @area_piso2_cirugia = (SELECT id FROM areas WHERE nombre = 'Piso2 Salas de Cirugía' LIMIT 1);
SET @area_admisiones_urgencias = (SELECT id FROM areas WHERE nombre = 'Admisiones Urgencias' LIMIT 1);
SET @area_piso2_uci_neonatal = (SELECT id FROM areas WHERE nombre = 'Piso2 UCI Neonatal' LIMIT 1);
SET @area_umi = (SELECT id FROM areas WHERE nombre = 'UMI' LIMIT 1);
SET @area_seguimiento_programas = (SELECT id FROM areas WHERE nombre = 'Seguimiento a Programas' LIMIT 1);
SET @area_neurofisiologia = (SELECT id FROM areas WHERE nombre = 'Neurofisiología' LIMIT 1);
SET @area_piso4_uci_adulto = (SELECT id FROM areas WHERE nombre = 'Piso4 UCI Adulto' LIMIT 1);
SET @area_expansion_urgencias = (SELECT id FROM areas WHERE nombre = 'Expansión Urgencias' LIMIT 1);

-- Variables para IDs de categorías
SET @cat_gestion_usuarios = (SELECT id FROM categorias WHERE nombre = 'Gestión de Usuarios' LIMIT 1);
SET @cat_soporte_profesional = (SELECT id FROM categorias WHERE nombre = 'Soporte Profesional' LIMIT 1);
SET @cat_soporte_clinico = (SELECT id FROM categorias WHERE nombre = 'Soporte Clínico' LIMIT 1);
SET @cat_plataforma_mesa = (SELECT id FROM categorias WHERE nombre = 'Plataforma Mesa de servicios' LIMIT 1);
SET @cat_disponibilidad = (SELECT id FROM categorias WHERE nombre = 'Disponibilidad' LIMIT 1);
SET @cat_equipos_tecnologicos = (SELECT id FROM categorias WHERE nombre = 'Soporte,Asignación, Configuración de Equipos Tecnológicos' LIMIT 1);

-- Caso 1: Inactivación usuarios (En curso/asignada)
INSERT INTO casos (numero_caso, tipo, area_id, categoria_id, usuario_solicitante_id, servicio_id, descripcion, estado, prioridad, fecha_creacion)
VALUES ('HUSRT-64223', 'requerimiento', @area_talento_humano, @cat_gestion_usuarios, @usuario_laura, 23,
'Solicitud de inactivación de usuarios que ya no laboran en la institución', 'asignado', 'media', '2025-10-30 16:45:00');

SET @caso_id = LAST_INSERT_ID();
INSERT INTO asignaciones_casos (caso_id, usuario_soporte_id, usuario_asigno_id, activo, fecha_asignacion)
VALUES (@caso_id, @usuario_duvan, 1, 1, '2025-10-30 16:50:00');

-- Caso 2: Caso facturas rechazadas (Nuevo)
INSERT INTO casos (numero_caso, tipo, area_id, categoria_id, usuario_solicitante_id, servicio_id, descripcion, estado, prioridad, fecha_creacion)
VALUES ('HUSRT-64240', 'requerimiento', @area_auditoria, @cat_soporte_profesional, @usuario_sandra, 15,
'Revisión y corrección de facturas rechazadas por el sistema', 'nuevo', 'alta', '2025-10-31 10:18:00');

-- Caso 3: Desbloqueo de usuario (Cerrado)
INSERT INTO casos (numero_caso, tipo, area_id, categoria_id, usuario_solicitante_id, servicio_id, descripcion, estado, prioridad, fecha_creacion, fecha_cierre, solucion)
VALUES ('HUSRT-64239', 'requerimiento', @area_piso2_cirugia, @cat_gestion_usuarios, @usuario_paola, 4,
'Usuario bloqueado por múltiples intentos fallidos de acceso', 'cerrado', 'baja', '2025-10-31 10:13:00', '2025-10-31 10:14:00', 'Usuario desbloqueado exitosamente');

SET @caso_id = LAST_INSERT_ID();
INSERT INTO asignaciones_casos (caso_id, usuario_soporte_id, usuario_asigno_id, activo, fecha_asignacion)
VALUES (@caso_id, @usuario_paola, 1, 1, '2025-10-31 10:13:00');

-- Caso 4: Solicitud modificación lista de chequeo segura Software Servinte (Cerrado)
INSERT INTO casos (numero_caso, tipo, area_id, categoria_id, usuario_solicitante_id, servicio_id, descripcion, estado, prioridad, fecha_creacion, fecha_cierre, solucion)
VALUES ('HUSRT-63991', 'incidencia', @area_piso2_cirugia, @cat_soporte_clinico, @usuario_lidia, 4,
'Solicitud de modificación en la lista de chequeo segura del Software Servinte para mejoras en el flujo de la historia clínica sistematizada', 'cerrado', 'alta', '2025-10-27 07:49:00', '2025-10-31 09:36:00', 'Se realizaron las modificaciones solicitadas en la lista de chequeo');

SET @caso_id = LAST_INSERT_ID();
INSERT INTO asignaciones_casos (caso_id, usuario_soporte_id, usuario_asigno_id, activo, fecha_asignacion)
VALUES (@caso_id, @usuario_diana, 1, 1, '2025-10-27 08:00:00');

-- Caso 5: Bloqueo de usuario (Cerrado)
INSERT INTO casos (numero_caso, tipo, area_id, categoria_id, usuario_solicitante_id, servicio_id, descripcion, estado, prioridad, fecha_creacion, fecha_cierre, solucion)
VALUES ('HUSRT-64237', 'incidencia', @area_admisiones_urgencias, @cat_soporte_clinico, @usuario_diana, 16,
'Usuario requiere ser bloqueado por errores generados desde el área', 'cerrado', 'baja', '2025-10-31 09:17:00', '2025-10-31 09:19:00', 'Usuario bloqueado según lo solicitado');

SET @caso_id = LAST_INSERT_ID();
INSERT INTO asignaciones_casos (caso_id, usuario_soporte_id, usuario_asigno_id, activo, fecha_asignacion)
VALUES (@caso_id, @usuario_diana, 1, 1, '2025-10-31 09:17:00');

-- Caso 6: PENDIENTE DE AVAL NOTA MEDICA (Cerrado)
INSERT INTO casos (numero_caso, tipo, area_id, categoria_id, usuario_solicitante_id, servicio_id, descripcion, estado, prioridad, fecha_creacion, fecha_cierre, solucion)
VALUES ('HUSRT-64235', 'incidencia', @area_piso2_uci_neonatal, @cat_soporte_clinico, @usuario_diana, 6,
'Pendiente de aval para nota médica, apoyo en el manejo de errores generados desde las diferentes áreas', 'cerrado', 'baja', '2025-10-31 09:10:00', '2025-10-31 09:14:00', 'Se gestionó el aval de la nota médica correctamente');

SET @caso_id = LAST_INSERT_ID();
INSERT INTO asignaciones_casos (caso_id, usuario_soporte_id, usuario_asigno_id, activo, fecha_asignacion)
VALUES (@caso_id, @usuario_mayerly, 1, 1, '2025-10-31 09:10:00');

-- Caso 7: AJUSTAR NOMBRE, PERFILES EN ALMERA Y PLATAFORMA VIRTUAL (Nuevo)
INSERT INTO casos (numero_caso, tipo, area_id, categoria_id, usuario_solicitante_id, servicio_id, descripcion, estado, prioridad, fecha_creacion)
VALUES ('HUSRT-64236', 'requerimiento', @area_umi, @cat_plataforma_mesa, @usuario_jenny, 30,
'Ajustar nombre y perfiles de usuario en Almera y plataforma virtual', 'nuevo', 'media', '2025-10-31 09:07:00');

-- Caso 8: APOYO REVISION IMPRESORA UMI (Nuevo)
INSERT INTO casos (numero_caso, tipo, area_id, categoria_id, usuario_solicitante_id, servicio_id, descripcion, estado, prioridad, fecha_creacion)
VALUES ('HUSRT-64234', 'requerimiento', @area_seguimiento_programas, @cat_equipos_tecnologicos, @usuario_natalia, 23,
'Solicitud de apoyo para revisión y configuración de impresora en UMI', 'nuevo', 'media', '2025-10-31 08:56:00');

-- Caso 9: Casos facturas sin Cuv (Nuevo)
INSERT INTO casos (numero_caso, tipo, area_id, categoria_id, usuario_solicitante_id, servicio_id, descripcion, estado, prioridad, fecha_creacion)
VALUES ('HUSRT-64233', 'requerimiento', @area_auditoria, @cat_soporte_profesional, @usuario_sandra, 15,
'Casos de facturas que no tienen código CUV asignado', 'nuevo', 'alta', '2025-10-31 08:22:00');

-- Caso 10: Bloqueo de usuario - Neurofisiología (Cerrado)
INSERT INTO casos (numero_caso, tipo, area_id, categoria_id, usuario_solicitante_id, servicio_id, descripcion, estado, prioridad, fecha_creacion, fecha_cierre, solucion)
VALUES ('HUSRT-64232', 'incidencia', @area_neurofisiologia, @cat_disponibilidad, @usuario_diana, 22,
'Usuario bloqueado por problemas de disponibilidad del sistema', 'cerrado', 'baja', '2025-10-31 08:00:00', '2025-10-31 08:00:00', 'Usuario desbloqueado y problema de disponibilidad solucionado');

SET @caso_id = LAST_INSERT_ID();
INSERT INTO asignaciones_casos (caso_id, usuario_soporte_id, usuario_asigno_id, activo, fecha_asignacion)
VALUES (@caso_id, @usuario_diana, 1, 1, '2025-10-31 08:00:00');

-- Caso 11: PENDIENTE DE AVAL NOTA MEDICA - UCI Adulto (Cerrado)
INSERT INTO casos (numero_caso, tipo, area_id, categoria_id, usuario_solicitante_id, servicio_id, descripcion, estado, prioridad, fecha_creacion, fecha_cierre, solucion)
VALUES ('HUSRT-64231', 'incidencia', @area_piso4_uci_adulto, @cat_disponibilidad, @usuario_diana, 5,
'Pendiente de aval nota médica por problemas de disponibilidad', 'cerrado', 'baja', '2025-10-31 07:58:00', '2025-10-31 07:59:00', 'Se solucionó el problema de disponibilidad y se gestionó el aval');

SET @caso_id = LAST_INSERT_ID();
INSERT INTO asignaciones_casos (caso_id, usuario_soporte_id, usuario_asigno_id, activo, fecha_asignacion)
VALUES (@caso_id, @usuario_mayerly, 1, 1, '2025-10-31 07:58:00');

-- Caso 12: Dificultades con visualizar reporte de laboratorios (Cerrado)
INSERT INTO casos (numero_caso, tipo, area_id, categoria_id, usuario_solicitante_id, servicio_id, descripcion, estado, prioridad, fecha_creacion, fecha_cierre, solucion)
VALUES ('HUSRT-64230', 'incidencia', @area_expansion_urgencias, @cat_disponibilidad, @usuario_diana, 1,
'Dificultades para visualizar reporte de laboratorios por problemas de disponibilidad', 'cerrado', 'baja', '2025-10-31 07:53:00', '2025-10-31 07:55:00', 'Se restauró el acceso a los reportes de laboratorio correctamente');

SET @caso_id = LAST_INSERT_ID();
INSERT INTO asignaciones_casos (caso_id, usuario_soporte_id, usuario_asigno_id, activo, fecha_asignacion)
VALUES (@caso_id, @usuario_diana, 1, 1, '2025-10-31 07:53:00');

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================

SELECT 'Script ejecutado exitosamente' AS resultado;
SELECT COUNT(*) AS total_usuarios FROM usuarios;
SELECT COUNT(*) AS total_casos FROM casos;
SELECT COUNT(*) AS total_areas FROM areas;
SELECT COUNT(*) AS total_categorias FROM categorias;
