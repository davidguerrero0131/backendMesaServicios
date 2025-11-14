-- MySQL dump 10.13  Distrib 8.4.7, for Linux (x86_64)
--
-- Host: localhost    Database: mesa_servicios_husrt
-- ------------------------------------------------------
-- Server version	8.4.7

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `archivos_adjuntos`
--

DROP TABLE IF EXISTS `archivos_adjuntos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `archivos_adjuntos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre_original` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre_archivo` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ruta_archivo` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo_mime` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tamano_bytes` bigint DEFAULT NULL,
  `referencia_tipo` enum('caso','seguimiento','comentario') COLLATE utf8mb4_unicode_ci NOT NULL,
  `referencia_id` int NOT NULL,
  `usuario_id` int NOT NULL,
  `fecha_subida` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `usuario_id` (`usuario_id`),
  CONSTRAINT `archivos_adjuntos_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `archivos_adjuntos`
--

LOCK TABLES `archivos_adjuntos` WRITE;
/*!40000 ALTER TABLE `archivos_adjuntos` DISABLE KEYS */;
/*!40000 ALTER TABLE `archivos_adjuntos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `areas`
--

DROP TABLE IF EXISTS `areas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `areas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci,
  `area_padre_id` int DEFAULT NULL,
  `gestiona_solicitudes` tinyint(1) DEFAULT '1',
  `activo` tinyint(1) DEFAULT '1',
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `area_padre_id` (`area_padre_id`),
  CONSTRAINT `areas_ibfk_1` FOREIGN KEY (`area_padre_id`) REFERENCES `areas` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `areas`
--

LOCK TABLES `areas` WRITE;
/*!40000 ALTER TABLE `areas` DISABLE KEYS */;
INSERT INTO `areas` VALUES (1,'Hospital Universitario San Rafael de Tunja','Entidad principal',NULL,0,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(2,'Gestión de la Información','Área de tecnologías de la información',1,1,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(3,'Gestión de Indicadores','Área de gestión de indicadores institucionales',1,1,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(4,'Novedades de Habilitación','Área de habilitación de servicios',1,1,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(5,'Comunicaciones','Área de comunicaciones y medios',1,1,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(6,'Talento Humano','Gestión del recurso humano',1,0,1,'2025-10-31 15:49:07','2025-10-31 18:44:32'),(7,'Auditoría de Cuentas','Auditoría de facturación y cuentas',1,0,1,'2025-10-31 15:49:07','2025-10-31 18:44:32'),(8,'Piso2 Salas de Cirugía','Salas de cirugía piso 2',1,0,1,'2025-10-31 15:49:07','2025-10-31 18:44:32'),(9,'Admisiones Urgencias','Admisiones del área de urgencias',1,0,1,'2025-10-31 15:49:07','2025-10-31 18:44:32'),(10,'Piso2 UCI Neonatal','UCI Neonatal piso 2',1,0,1,'2025-10-31 15:49:07','2025-10-31 18:44:32'),(11,'UMI','Unidad de Medicina Interna',1,0,1,'2025-10-31 15:49:07','2025-10-31 18:44:32'),(12,'Seguimiento a Programas','Seguimiento y control de programas',1,0,1,'2025-10-31 15:49:07','2025-10-31 18:44:32'),(13,'Neurofisiología','Área de neurofisiología',1,0,1,'2025-10-31 15:49:07','2025-10-31 18:44:32'),(14,'Piso4 UCI Adulto','UCI Adulto piso 4',1,0,1,'2025-10-31 15:49:07','2025-10-31 18:44:32'),(15,'Expansión Urgencias','Expansión del área de urgencias',1,0,1,'2025-10-31 15:49:07','2025-10-31 18:44:32');
/*!40000 ALTER TABLE `areas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `asignaciones_casos`
--

DROP TABLE IF EXISTS `asignaciones_casos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `asignaciones_casos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `caso_id` int NOT NULL,
  `usuario_soporte_id` int NOT NULL,
  `usuario_asigno_id` int NOT NULL,
  `activo` tinyint(1) DEFAULT '1',
  `fecha_asignacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `usuario_asigno_id` (`usuario_asigno_id`),
  KEY `idx_asignaciones_caso` (`caso_id`),
  KEY `idx_asignaciones_usuario` (`usuario_soporte_id`),
  CONSTRAINT `asignaciones_casos_ibfk_1` FOREIGN KEY (`caso_id`) REFERENCES `casos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `asignaciones_casos_ibfk_2` FOREIGN KEY (`usuario_soporte_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `asignaciones_casos_ibfk_3` FOREIGN KEY (`usuario_asigno_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `asignaciones_casos`
--

LOCK TABLES `asignaciones_casos` WRITE;
/*!40000 ALTER TABLE `asignaciones_casos` DISABLE KEYS */;
INSERT INTO `asignaciones_casos` VALUES (2,64223,2,1,1,'2025-10-30 21:50:00'),(3,64225,5,1,1,'2025-10-31 15:13:00'),(4,64226,6,1,1,'2025-10-27 13:00:00'),(5,64227,6,1,1,'2025-10-31 14:17:00'),(6,64228,8,1,1,'2025-10-31 14:10:00'),(7,64232,6,1,1,'2025-10-31 13:00:00'),(8,64233,8,1,1,'2025-10-31 12:58:00'),(9,64234,6,1,1,'2025-10-31 12:53:00');
/*!40000 ALTER TABLE `asignaciones_casos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `caso_asignaciones`
--

DROP TABLE IF EXISTS `caso_asignaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `caso_asignaciones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `caso_id` int NOT NULL,
  `usuario_asignado_id` int NOT NULL,
  `usuario_asigno_id` int NOT NULL COMMENT 'Quién realizó la asignación',
  `fecha_asignacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `activo` tinyint(1) DEFAULT '1' COMMENT '1=asignación activa, 0=reasignado a otro',
  `fecha_desasignacion` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `usuario_asigno_id` (`usuario_asigno_id`),
  KEY `idx_caso_asignaciones_caso` (`caso_id`),
  KEY `idx_caso_asignaciones_usuario` (`usuario_asignado_id`),
  KEY `idx_caso_asignaciones_activo` (`activo`),
  CONSTRAINT `caso_asignaciones_ibfk_1` FOREIGN KEY (`caso_id`) REFERENCES `casos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `caso_asignaciones_ibfk_2` FOREIGN KEY (`usuario_asignado_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `caso_asignaciones_ibfk_3` FOREIGN KEY (`usuario_asigno_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabla para gestionar asignaciones múltiples de casos a usuarios de soporte';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `caso_asignaciones`
--

LOCK TABLES `caso_asignaciones` WRITE;
/*!40000 ALTER TABLE `caso_asignaciones` DISABLE KEYS */;
/*!40000 ALTER TABLE `caso_asignaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `caso_logs`
--

DROP TABLE IF EXISTS `caso_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `caso_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `caso_id` int NOT NULL,
  `usuario_id` int NOT NULL,
  `accion` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Tipo de acción: creado, asignado, comentario, cerrado, etc.',
  `estado_anterior` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado_nuevo` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `detalle` text COLLATE utf8mb4_unicode_ci COMMENT 'Comentario, solución o descripción de la acción',
  `archivos_adjuntos` json DEFAULT NULL COMMENT 'Array de archivos adjuntos en formato JSON',
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_caso_logs_caso` (`caso_id`),
  KEY `idx_caso_logs_usuario` (`usuario_id`),
  KEY `idx_caso_logs_fecha` (`fecha_creacion`),
  CONSTRAINT `caso_logs_ibfk_1` FOREIGN KEY (`caso_id`) REFERENCES `casos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `caso_logs_ibfk_2` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Registro de auditoría de todas las acciones en los casos';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `caso_logs`
--

LOCK TABLES `caso_logs` WRITE;
/*!40000 ALTER TABLE `caso_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `caso_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `casos`
--

DROP TABLE IF EXISTS `casos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `casos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `numero_caso` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo` enum('requerimiento','incidencia') COLLATE utf8mb4_unicode_ci NOT NULL,
  `area_id` int NOT NULL,
  `categoria_id` int NOT NULL,
  `usuario_solicitante_id` int NOT NULL,
  `servicio_id` int NOT NULL,
  `promesa_valor` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ubicacion_especifica` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `estado` enum('nuevo','asignado','en_curso','en_seguimiento','cerrado') COLLATE utf8mb4_unicode_ci DEFAULT 'nuevo',
  `prioridad` enum('baja','media','alta','critica') COLLATE utf8mb4_unicode_ci DEFAULT 'media',
  `solucion` text COLLATE utf8mb4_unicode_ci,
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `fecha_asignacion` timestamp NULL DEFAULT NULL,
  `fecha_cierre` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `numero_caso` (`numero_caso`),
  KEY `categoria_id` (`categoria_id`),
  KEY `idx_casos_estado` (`estado`),
  KEY `idx_casos_usuario_solicitante` (`usuario_solicitante_id`),
  KEY `idx_casos_area` (`area_id`),
  KEY `idx_casos_numero` (`numero_caso`),
  KEY `fk_casos_servicio` (`servicio_id`),
  CONSTRAINT `casos_ibfk_1` FOREIGN KEY (`area_id`) REFERENCES `areas` (`id`),
  CONSTRAINT `casos_ibfk_2` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`),
  CONSTRAINT `casos_ibfk_3` FOREIGN KEY (`usuario_solicitante_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `fk_casos_servicio` FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=64235 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `casos`
--

LOCK TABLES `casos` WRITE;
/*!40000 ALTER TABLE `casos` DISABLE KEYS */;
INSERT INTO `casos` VALUES (64223,'HUSRT-64223','requerimiento',6,11,3,23,NULL,NULL,'Solicitud de inactivación de usuarios que ya no laboran en la institución','asignado','media',NULL,'2025-10-30 21:45:00','2025-10-31 15:51:08',NULL,NULL),(64224,'HUSRT-64240','requerimiento',7,52,4,15,NULL,NULL,'Revisión y corrección de facturas rechazadas por el sistema','nuevo','alta',NULL,'2025-10-31 15:18:00','2025-10-31 15:51:08',NULL,NULL),(64225,'HUSRT-64239','requerimiento',8,11,5,4,NULL,NULL,'Usuario bloqueado por múltiples intentos fallidos de acceso','cerrado','baja','Usuario desbloqueado exitosamente','2025-10-31 15:13:00','2025-10-31 15:51:08',NULL,'2025-10-31 15:14:00'),(64226,'HUSRT-63991','incidencia',8,53,7,4,NULL,NULL,'Solicitud de modificación en la lista de chequeo segura del Software Servinte para mejoras en el flujo de la historia clínica sistematizada','cerrado','alta','Se realizaron las modificaciones solicitadas en la lista de chequeo','2025-10-27 12:49:00','2025-10-31 15:51:08',NULL,'2025-10-31 14:36:00'),(64227,'HUSRT-64237','incidencia',9,53,6,16,NULL,NULL,'Usuario requiere ser bloqueado por errores generados desde el área','cerrado','baja','Usuario bloqueado según lo solicitado','2025-10-31 14:17:00','2025-10-31 15:51:08',NULL,'2025-10-31 14:19:00'),(64228,'HUSRT-64235','incidencia',10,53,6,6,NULL,NULL,'Pendiente de aval para nota médica, apoyo en el manejo de errores generados desde las diferentes áreas','cerrado','baja','Se gestionó el aval de la nota médica correctamente','2025-10-31 14:10:00','2025-10-31 15:51:08',NULL,'2025-10-31 14:14:00'),(64229,'HUSRT-64236','requerimiento',11,15,9,30,NULL,NULL,'Ajustar nombre y perfiles de usuario en Almera y plataforma virtual','nuevo','media',NULL,'2025-10-31 14:07:00','2025-10-31 15:51:08',NULL,NULL),(64230,'HUSRT-64234','requerimiento',12,55,10,23,NULL,NULL,'Solicitud de apoyo para revisión y configuración de impresora en UMI','nuevo','media',NULL,'2025-10-31 13:56:00','2025-10-31 15:51:08',NULL,NULL),(64231,'HUSRT-64233','requerimiento',7,52,4,15,NULL,NULL,'Casos de facturas que no tienen código CUV asignado','nuevo','alta',NULL,'2025-10-31 13:22:00','2025-10-31 15:51:08',NULL,NULL),(64232,'HUSRT-64232','incidencia',13,54,6,22,NULL,NULL,'Usuario bloqueado por problemas de disponibilidad del sistema','cerrado','baja','Usuario desbloqueado y problema de disponibilidad solucionado','2025-10-31 13:00:00','2025-10-31 15:51:08',NULL,'2025-10-31 13:00:00'),(64233,'HUSRT-64231','incidencia',14,54,6,5,NULL,NULL,'Pendiente de aval nota médica por problemas de disponibilidad','cerrado','baja','Se solucionó el problema de disponibilidad y se gestionó el aval','2025-10-31 12:58:00','2025-10-31 15:51:08',NULL,'2025-10-31 12:59:00'),(64234,'HUSRT-64230','incidencia',15,54,6,1,NULL,NULL,'Dificultades para visualizar reporte de laboratorios por problemas de disponibilidad','cerrado','baja','Se restauró el acceso a los reportes de laboratorio correctamente','2025-10-31 12:53:00','2025-10-31 15:51:08',NULL,'2025-10-31 12:55:00');
/*!40000 ALTER TABLE `casos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `casos_datos_formatos`
--

DROP TABLE IF EXISTS `casos_datos_formatos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `casos_datos_formatos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `caso_id` int NOT NULL,
  `formato_id` int NOT NULL,
  `valor` text COLLATE utf8mb4_unicode_ci,
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `caso_id` (`caso_id`),
  KEY `formato_id` (`formato_id`),
  CONSTRAINT `casos_datos_formatos_ibfk_1` FOREIGN KEY (`caso_id`) REFERENCES `casos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `casos_datos_formatos_ibfk_2` FOREIGN KEY (`formato_id`) REFERENCES `formatos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `casos_datos_formatos`
--

LOCK TABLES `casos_datos_formatos` WRITE;
/*!40000 ALTER TABLE `casos_datos_formatos` DISABLE KEYS */;
/*!40000 ALTER TABLE `casos_datos_formatos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categorias`
--

DROP TABLE IF EXISTS `categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci,
  `area_id` int NOT NULL,
  `activo` tinyint(1) DEFAULT '1',
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `area_id` (`area_id`),
  CONSTRAINT `categorias_ibfk_1` FOREIGN KEY (`area_id`) REFERENCES `areas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=56 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias`
--

LOCK TABLES `categorias` WRITE;
/*!40000 ALTER TABLE `categorias` DISABLE KEYS */;
INSERT INTO `categorias` VALUES (1,'Acceso a Internet',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(2,'Acceso red interna por VPN',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(3,'Antivirus Apertura de Parámetros',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(4,'Capacitación a sistemas de información',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(5,'Carpetas Compartidas',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(6,'Copias de Respaldo a Sistemas de Información o Equipos Tecnológicos',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(7,'Correo Electrónico',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(8,'Desarrollo de Aplicativos',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(9,'Disponibilidad Errores en captación de datos',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(10,'Generación de Reportes a sistemas de información',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(11,'Gestión de Usuarios',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(12,'Instalación/actualización de Software (Office, otros)',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(13,'Traslado de equipos',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(14,'Parametrización a Sistemas de Información',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(15,'Plataforma Mesa de servicios',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(16,'Publicación en la página Web',NULL,2,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(17,'Afiche',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(18,'Avisos de prensa',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(19,'Carpeta',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(20,'Cartilla',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(21,'Cuña',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(22,'Diplomas',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(23,'Folleto',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(24,'Invitación',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(25,'Paraderos',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(26,'Pendones',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(27,'Plegable',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(28,'Registro Fotográfico',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(29,'Socialización',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(30,'Tarjetas',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(31,'Vallas',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(32,'Video',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(33,'Volante',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(34,'Wallpaper',NULL,5,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(35,'Creación de indicadores',NULL,3,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(36,'Inactivación o eliminación de indicadores',NULL,3,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(37,'Inducción o reinducción módulo de indicadores',NULL,3,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(38,'Modificación de ficha técnica indicadores',NULL,3,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(39,'Muestreos probabilísticos',NULL,3,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(40,'Reporte extemporáneo de indicadores',NULL,3,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(41,'Apertura de modalidad',NULL,4,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(42,'Apertura de servicio',NULL,4,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(43,'Cambio de complejidad',NULL,4,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(44,'Cambio de horario de prestación de servicios',NULL,4,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(45,'Cierre de sede',NULL,4,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(46,'Cierre definitivo del servicio',NULL,4,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(47,'Cierre temporal de servicio',NULL,4,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(48,'Reactivación del servicio',NULL,4,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(49,'Traslado del servicio',NULL,4,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(50,'CED',NULL,2,1,'2025-10-30 03:01:41','2025-10-30 03:01:41'),(51,'mante',NULL,2,1,'2025-10-30 10:27:46','2025-10-30 10:27:46'),(52,'Soporte Profesional','Soporte profesional especializado',2,1,'2025-10-31 15:49:07','2025-10-31 15:49:07'),(53,'Soporte Clínico','Soporte técnico clínico',2,1,'2025-10-31 15:49:07','2025-10-31 15:49:07'),(54,'Disponibilidad','Problemas de disponibilidad del sistema',2,1,'2025-10-31 15:49:07','2025-10-31 15:49:07'),(55,'Soporte,Asignación, Configuración de Equipos Tecnológicos','Soporte y configuración de equipos',2,1,'2025-10-31 15:49:07','2025-10-31 15:49:07');
/*!40000 ALTER TABLE `categorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `formatos`
--

DROP TABLE IF EXISTS `formatos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `formatos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `categoria_id` int NOT NULL,
  `nombre_campo` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo_campo` enum('texto','numero','fecha','lista_desplegable','area_texto','email','telefono') COLLATE utf8mb4_unicode_ci NOT NULL,
  `opciones_lista` json DEFAULT NULL,
  `obligatorio` tinyint(1) DEFAULT '0',
  `orden` int DEFAULT '0',
  `solo_requerimiento` tinyint(1) DEFAULT '1',
  `activo` tinyint(1) DEFAULT '1',
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `categoria_id` (`categoria_id`),
  CONSTRAINT `formatos_ibfk_1` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `formatos`
--

LOCK TABLES `formatos` WRITE;
/*!40000 ALTER TABLE `formatos` DISABLE KEYS */;
INSERT INTO `formatos` VALUES (1,11,'Fecha','fecha',NULL,1,1,1,1,'2025-10-30 01:33:20'),(2,11,'Tipo de solicitud','lista_desplegable','[\"Inactivación\", \"Creación\", \"Modificación\"]',1,2,1,1,'2025-10-30 01:33:20'),(3,11,'Identificación','texto',NULL,1,3,1,1,'2025-10-30 01:33:20'),(4,11,'Nombres','texto',NULL,1,4,1,1,'2025-10-30 01:33:20'),(5,11,'Primer Apellido','texto',NULL,1,5,1,1,'2025-10-30 01:33:20'),(6,11,'Segundo Apellido','texto',NULL,0,6,1,1,'2025-10-30 01:33:20'),(7,11,'Dirección','texto',NULL,0,7,1,1,'2025-10-30 01:33:20'),(8,11,'Número de celular','telefono',NULL,0,8,1,1,'2025-10-30 01:33:20'),(9,11,'E-mail','email',NULL,0,9,1,1,'2025-10-30 01:33:20'),(10,11,'Cargo / Profesión','texto',NULL,0,10,1,1,'2025-10-30 01:33:20'),(11,11,'Área / Proceso','texto',NULL,0,11,1,1,'2025-10-30 01:33:20'),(12,11,'Sede','texto',NULL,0,12,1,1,'2025-10-30 01:33:20'),(13,11,'Sistema de información','lista_desplegable','[\"SERVINTE\", \"ALMERA\", \"ORFEO\", \"PLATAFORMA VIRTUAL\", \"GLPI\", \"3CX\", \"HRCATH\"]',1,13,1,1,'2025-10-30 01:33:20'),(14,11,'Observaciones','area_texto',NULL,0,14,1,1,'2025-10-30 01:33:20'),(15,13,'Tipo de equipo','texto',NULL,1,1,1,1,'2025-10-30 01:33:20'),(16,13,'Marca','texto',NULL,1,2,1,1,'2025-10-30 01:33:20'),(17,13,'Modelo','texto',NULL,1,3,1,1,'2025-10-30 01:33:20'),(18,13,'Serial','texto',NULL,1,4,1,1,'2025-10-30 01:33:20'),(19,13,'Placa física','texto',NULL,1,5,1,1,'2025-10-30 01:33:20'),(20,13,'Estado del equipo a trasladar','texto',NULL,1,6,1,1,'2025-10-30 01:33:20'),(21,13,'Servicio actual','texto',NULL,1,7,1,1,'2025-10-30 01:33:20'),(22,13,'Ubicación actual','texto',NULL,1,8,1,1,'2025-10-30 01:33:20'),(23,13,'Nuevo Servicio','texto',NULL,1,9,1,1,'2025-10-30 01:33:20'),(24,13,'Ubicación nueva','texto',NULL,1,10,1,1,'2025-10-30 01:33:20'),(25,13,'Motivo del traslado','area_texto',NULL,1,11,1,1,'2025-10-30 01:33:20');
/*!40000 ALTER TABLE `formatos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `formularios`
--

DROP TABLE IF EXISTS `formularios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `formularios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `area_id` int NOT NULL,
  `tipo_solicitud` enum('requerimiento','incidencia','ambos') COLLATE utf8mb4_unicode_ci DEFAULT 'ambos',
  `incluir_promesa_valor` tinyint(1) DEFAULT '0',
  `campo_ubicacion_especifica_obligatorio` tinyint(1) DEFAULT '0',
  `activo` tinyint(1) DEFAULT '1',
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_area_formulario` (`area_id`),
  CONSTRAINT `formularios_ibfk_1` FOREIGN KEY (`area_id`) REFERENCES `areas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `formularios`
--

LOCK TABLES `formularios` WRITE;
/*!40000 ALTER TABLE `formularios` DISABLE KEYS */;
INSERT INTO `formularios` VALUES (1,2,'ambos',1,0,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(2,3,'ambos',1,0,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(3,4,'requerimiento',1,0,1,'2025-10-30 01:33:20','2025-10-30 01:33:20'),(4,5,'requerimiento',1,0,1,'2025-10-30 01:33:20','2025-10-30 01:33:20');
/*!40000 ALTER TABLE `formularios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `logs_auditoria`
--

DROP TABLE IF EXISTS `logs_auditoria`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `logs_auditoria` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuario_id` int DEFAULT NULL,
  `accion` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tabla_afectada` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `registro_id` int DEFAULT NULL,
  `datos_anteriores` json DEFAULT NULL,
  `datos_nuevos` json DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_logs_usuario` (`usuario_id`),
  KEY `idx_logs_fecha` (`fecha_creacion`),
  CONSTRAINT `logs_auditoria_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=82 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `logs_auditoria`
--

LOCK TABLES `logs_auditoria` WRITE;
/*!40000 ALTER TABLE `logs_auditoria` DISABLE KEYS */;
INSERT INTO `logs_auditoria` VALUES (81,1,'Login exitoso',NULL,NULL,NULL,NULL,'127.0.0.1','Mozilla/5.0 (X11; Linux x86_64; rv:144.0) Gecko/20100101 Firefox/144.0','2025-10-31 15:54:41');
/*!40000 ALTER TABLE `logs_auditoria` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notificaciones`
--

DROP TABLE IF EXISTS `notificaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notificaciones` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuario_id` int NOT NULL,
  `caso_id` int NOT NULL,
  `tipo` enum('asignacion','seguimiento','cierre','comentario') COLLATE utf8mb4_unicode_ci NOT NULL,
  `mensaje` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `leida` tinyint(1) DEFAULT '0',
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_lectura` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `caso_id` (`caso_id`),
  KEY `idx_notificaciones_usuario` (`usuario_id`),
  KEY `idx_notificaciones_leida` (`leida`),
  CONSTRAINT `notificaciones_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `notificaciones_ibfk_2` FOREIGN KEY (`caso_id`) REFERENCES `casos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notificaciones`
--

LOCK TABLES `notificaciones` WRITE;
/*!40000 ALTER TABLE `notificaciones` DISABLE KEYS */;
/*!40000 ALTER TABLE `notificaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `perfiles`
--

DROP TABLE IF EXISTS `perfiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `perfiles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci,
  `permisos` json DEFAULT NULL,
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `perfiles`
--

LOCK TABLES `perfiles` WRITE;
/*!40000 ALTER TABLE `perfiles` DISABLE KEYS */;
INSERT INTO `perfiles` VALUES (1,'Solicitante','Usuario que puede crear y dar seguimiento a sus casos','{\"crear_casos\": true, \"cerrar_casos\": false, \"asignar_casos\": false, \"ver_mis_casos\": true, \"ver_logs_casos\": 0, \"ver_todos_casos\": false, \"adjuntar_archivos\": true, \"administrar_areas\": false, \"comentar_mis_casos\": true, \"administrar_formatos\": false, \"administrar_usuarios\": false, \"administrar_servicios\": 0, \"administrar_categorias\": false}','2025-10-30 01:33:20'),(2,'Soporte Profesional','Usuario que gestiona casos de su área','{\"crear_casos\": true, \"cerrar_casos\": true, \"asignar_casos\": true, \"autoasignarse\": true, \"ver_mis_casos\": true, \"ver_casos_area\": true, \"ver_logs_casos\": 1, \"adjuntar_archivos\": true, \"administrar_areas\": false, \"administrar_formatos\": false, \"administrar_usuarios\": false, \"administrar_servicios\": 0, \"administrar_categorias\": false, \"comentar_casos_asignados\": true}','2025-10-30 01:33:20'),(3,'Administrador','Usuario con permisos completos','{\"ver_logs\": true, \"crear_casos\": true, \"cerrar_casos\": true, \"asignar_casos\": true, \"ver_logs_casos\": 1, \"ver_todos_casos\": true, \"adjuntar_archivos\": true, \"administrar_areas\": true, \"administrar_formatos\": true, \"administrar_usuarios\": true, \"comentar_todos_casos\": true, \"administrar_servicios\": 1, \"administrar_categorias\": true, \"administrar_configuracion\": true}',NULL);
/*!40000 ALTER TABLE `perfiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seguimientos`
--

DROP TABLE IF EXISTS `seguimientos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seguimientos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `caso_id` int NOT NULL,
  `usuario_id` int NOT NULL,
  `comentario` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `es_solucion` tinyint(1) DEFAULT '0',
  `tipo` enum('seguimiento','solucion') COLLATE utf8mb4_unicode_ci DEFAULT 'seguimiento',
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `usuario_id` (`usuario_id`),
  KEY `idx_seguimientos_caso` (`caso_id`),
  CONSTRAINT `seguimientos_ibfk_1` FOREIGN KEY (`caso_id`) REFERENCES `casos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `seguimientos_ibfk_2` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seguimientos`
--

LOCK TABLES `seguimientos` WRITE;
/*!40000 ALTER TABLE `seguimientos` DISABLE KEYS */;
/*!40000 ALTER TABLE `seguimientos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `servicios`
--

DROP TABLE IF EXISTS `servicios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `servicios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci,
  `orden` int DEFAULT '0',
  `activo` tinyint(1) DEFAULT '1',
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=62 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `servicios`
--

LOCK TABLES `servicios` WRITE;
/*!40000 ALTER TABLE `servicios` DISABLE KEYS */;
INSERT INTO `servicios` VALUES (1,'Urgencias',NULL,59,1,'2025-10-30 03:10:31'),(2,'Consulta Externa',NULL,13,1,'2025-10-30 03:10:31'),(3,'Hospitalización',NULL,27,1,'2025-10-30 03:10:31'),(4,'Cirugía',NULL,11,1,'2025-10-30 03:10:31'),(5,'UCI Adultos',NULL,56,1,'2025-10-30 03:10:31'),(6,'UCI Neonatal',NULL,57,1,'2025-10-30 03:10:31'),(7,'UCI Pediátrica',NULL,58,1,'2025-10-30 03:10:31'),(8,'Laboratorio Clínico',NULL,30,1,'2025-10-30 03:10:31'),(9,'Imagenología',NULL,28,1,'2025-10-30 03:10:31'),(10,'Radiología',NULL,46,1,'2025-10-30 03:10:31'),(11,'Ecografía',NULL,18,1,'2025-10-30 03:10:31'),(12,'Tomografía',NULL,54,1,'2025-10-30 03:10:31'),(13,'Resonancia Magnética',NULL,49,1,'2025-10-30 03:10:31'),(14,'Farmacia',NULL,22,1,'2025-10-30 03:10:31'),(15,'Facturación',NULL,21,1,'2025-10-30 03:10:31'),(16,'Admisiones',NULL,1,1,'2025-10-30 03:10:31'),(17,'Caja',NULL,8,1,'2025-10-30 03:10:31'),(18,'Archivo Clínico',NULL,4,1,'2025-10-30 03:10:31'),(19,'Esterilización',NULL,20,1,'2025-10-30 03:10:31'),(20,'Lavandería',NULL,31,1,'2025-10-30 03:10:31'),(21,'Mantenimiento',NULL,33,1,'2025-10-30 03:10:31'),(22,'Sistemas',NULL,51,1,'2025-10-30 03:10:31'),(23,'Recursos Humanos',NULL,48,1,'2025-10-30 03:10:31'),(24,'Contabilidad',NULL,14,1,'2025-10-30 03:10:31'),(25,'Compras',NULL,12,1,'2025-10-30 03:10:31'),(26,'Almacén',NULL,2,1,'2025-10-30 03:10:31'),(27,'Sala de Partos',NULL,50,1,'2025-10-30 03:10:31'),(28,'Ginecología',NULL,25,1,'2025-10-30 03:10:31'),(29,'Pediatría',NULL,43,1,'2025-10-30 03:10:31'),(30,'Medicina Interna',NULL,34,1,'2025-10-30 03:10:31'),(31,'Ortopedia',NULL,40,1,'2025-10-30 03:10:31'),(32,'Neurología',NULL,36,1,'2025-10-30 03:10:31'),(33,'Cardiología',NULL,10,1,'2025-10-30 03:10:31'),(34,'Nefrología',NULL,35,1,'2025-10-30 03:10:31'),(35,'Gastroenterología',NULL,24,1,'2025-10-30 03:10:31'),(36,'Dermatología',NULL,16,1,'2025-10-30 03:10:31'),(37,'Oftalmología',NULL,39,1,'2025-10-30 03:10:31'),(38,'Otorrinolaringología',NULL,41,1,'2025-10-30 03:10:31'),(39,'Odontología',NULL,38,1,'2025-10-30 03:10:31'),(40,'Psicología',NULL,44,1,'2025-10-30 03:10:31'),(41,'Fisioterapia',NULL,23,1,'2025-10-30 03:10:31'),(42,'Nutrición',NULL,37,1,'2025-10-30 03:10:31'),(43,'Trabajo Social',NULL,55,1,'2025-10-30 03:10:31'),(44,'Terapia Respiratoria',NULL,53,1,'2025-10-30 03:10:31'),(45,'Banco de Sangre',NULL,6,1,'2025-10-30 03:10:31'),(46,'Patología',NULL,42,1,'2025-10-30 03:10:31'),(47,'Quimioterapia',NULL,45,1,'2025-10-30 03:10:31'),(48,'Hemodiálisis',NULL,26,1,'2025-10-30 03:10:31'),(49,'Endoscopia',NULL,19,1,'2025-10-30 03:10:31'),(50,'Rayos X',NULL,47,1,'2025-10-30 03:10:31'),(51,'Mamografía',NULL,32,1,'2025-10-30 03:10:31'),(52,'Densitometría',NULL,15,1,'2025-10-30 03:10:31'),(53,'Ambulancia',NULL,3,1,'2025-10-30 03:10:31'),(54,'Auditorio',NULL,5,1,'2025-10-30 03:10:31'),(55,'Cafetería',NULL,7,1,'2025-10-30 03:10:31'),(56,'Capellanía',NULL,9,1,'2025-10-30 03:10:31'),(57,'Dirección General',NULL,17,1,'2025-10-30 03:10:31'),(58,'Subdirección',NULL,52,1,'2025-10-30 03:10:31'),(59,'Junta Directiva',NULL,29,1,'2025-10-30 03:10:31'),(60,'Radio',NULL,1,0,'2025-10-31 09:09:09'),(61,'QWT',NULL,1,1,'2025-10-31 09:09:58');
/*!40000 ALTER TABLE `servicios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `codigo` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contrasena` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `correo` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cedula` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre_completo` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `perfil_id` int NOT NULL,
  `area_id` int DEFAULT NULL,
  `servicio_id` int DEFAULT NULL,
  `activo` tinyint(1) DEFAULT '1',
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `ultimo_acceso` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `codigo` (`codigo`),
  UNIQUE KEY `correo` (`correo`),
  UNIQUE KEY `cedula` (`cedula`),
  KEY `perfil_id` (`perfil_id`),
  KEY `area_id` (`area_id`),
  KEY `fk_usuarios_servicio` (`servicio_id`),
  CONSTRAINT `fk_usuarios_servicio` FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`id`),
  CONSTRAINT `usuarios_ibfk_1` FOREIGN KEY (`perfil_id`) REFERENCES `perfiles` (`id`),
  CONSTRAINT `usuarios_ibfk_2` FOREIGN KEY (`area_id`) REFERENCES `areas` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'admin','$2a$10$x8PpPgq0ic9K7mWZ6vAJRuHJ1OpeKUH12brZCjZ.FsWb08EwF/Y9e','admin@hospitalsanrafael.gov.co','0000000000','Administrador del Sistema',3,1,NULL,1,'2025-10-30 01:33:20','2025-10-31 15:54:41','2025-10-31 15:54:41'),(2,'DVA001','$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a','dvargas@husrt.gov.co','1053123456','Duvan Yesid Vargas Avendaño',2,2,22,1,'2025-10-31 15:51:08','2025-10-31 15:51:08',NULL),(3,'LCC001','$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a','lcetina@husrt.gov.co','1053223456','Laura Catalina Cetina Natale',1,6,23,1,'2025-10-31 15:51:08','2025-10-31 15:51:08',NULL),(4,'SMV001','$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a','svargas@husrt.gov.co','1053323456','Sandra Milena Vargas Fonseca',1,7,15,1,'2025-10-31 15:51:08','2025-10-31 15:51:08',NULL),(5,'PML001','$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a','plara@husrt.gov.co','1053423456','Paola Milena Lara Suárez',2,2,22,1,'2025-10-31 15:51:08','2025-10-31 15:51:08',NULL),(6,'DCA001','$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a','dalarcon@husrt.gov.co','1053523456','Diana Carolina Alarcon Contreras',2,2,22,1,'2025-10-31 15:51:08','2025-10-31 15:51:08',NULL),(7,'LYP001','$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a','lyperez@husrt.gov.co','1053623456','Lidia Yaneth Perez Rodriguez',1,8,4,1,'2025-10-31 15:51:08','2025-10-31 15:51:08',NULL),(8,'MSQ001','$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a','mquiroga@husrt.gov.co','1053723456','Mayerly Sughey Quiroga Espitia',2,2,22,1,'2025-10-31 15:51:08','2025-10-31 15:51:08',NULL),(9,'JPL001','$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a','jlizarazo@husrt.gov.co','1053823456','Jenny Paola Lizarazo',1,11,30,1,'2025-10-31 15:51:08','2025-10-31 15:51:08',NULL),(10,'NOF001','$2a$10$YeFm4xR3jduFm5JKuuQLSOJHKIgHTaK3lMuyOy329UBMRUzOxNw9a','nortiz@husrt.gov.co','1053923456','Natalia Ortiz Fandiño',1,12,23,1,'2025-10-31 15:51:08','2025-10-31 15:51:08',NULL);
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-10-31 13:50:24
