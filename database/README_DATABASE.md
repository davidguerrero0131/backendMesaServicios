# Archivos de Base de Datos - Mesa de Servicios HUSRT

## Contenido del Directorio

Este directorio contiene todos los archivos SQL necesarios para instalar y configurar la base de datos del sistema Mesa de Servicios HUSRT.

## Archivos Disponibles

### 1. schema_only.sql

**Descripcion:** Estructura completa de la base de datos sin datos

**Contenido:**
- Definicion de todas las tablas
- Indices y claves primarias
- Claves foraneas y relaciones
- Restricciones y validaciones
- NO contiene datos

**Uso recomendado:**
- Instalacion en produccion
- Entornos donde se crearan datos desde cero
- Desarrollo inicial

**Como usar:**
```bash
# Crear base de datos
mysql -u root -p -e "CREATE DATABASE mesa_servicios_husrt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Importar esquema
mysql -u root -p mesa_servicios_husrt < schema_only.sql
```

**Tamano aproximado:** 19 KB

**Tablas creadas:** 16 tablas principales

### 2. mesa_servicios_backup_completo.sql

**Descripcion:** Respaldo completo con estructura y datos de prueba

**Contenido:**
- Todas las tablas con estructura completa
- Usuario administrador
- 9 usuarios de prueba con nombres reales
- 12 casos de ejemplo
- Areas del hospital (15 areas)
- Categorias de casos (55 categorias)
- Servicios del hospital (61 servicios)
- Perfiles de usuario (3 perfiles)
- Asignaciones de casos
- Datos de configuracion

**Uso recomendado:**
- Desarrollo y pruebas
- Demostraciones
- Capacitacion de usuarios
- Ambiente de pruebas (staging)

**Como usar:**
```bash
# Crear base de datos
mysql -u root -p -e "CREATE DATABASE mesa_servicios_husrt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Importar backup completo
mysql -u root -p mesa_servicios_husrt < mesa_servicios_backup_completo.sql
```

**Tamano aproximado:** 41 KB

**Datos incluidos:**
- 10 usuarios (1 admin + 9 usuarios de prueba)
- 12 casos con diferentes estados
- 15 areas organizacionales
- 55 categorias de casos
- 61 servicios hospitalarios
- 3 perfiles de acceso

**Credenciales:**
- Admin: `admin` / `HusrtAdmin2025!`
- Usuarios: ver archivo `../CREDENCIALES_PRUEBA.md`

### 3. datos_prueba.sql

**Descripcion:** Script para insertar datos de prueba en base existente

**Contenido:**
- Cambio de contrasena del administrador
- Limpieza de datos existentes
- Creacion de areas adicionales
- Creacion de categorias adicionales
- Creacion de 9 usuarios con nombres reales
- Creacion de 12 casos de ejemplo

**Uso recomendado:**
- Agregar datos de prueba a una instalacion existente
- Resetear datos de prueba
- Poblar base de datos de desarrollo

**Como usar:**
```bash
# La base de datos debe existir y tener el esquema
mysql -u root -p mesa_servicios_husrt < datos_prueba.sql
```

**ADVERTENCIA:** Este script elimina casos y usuarios existentes (excepto admin)

**Tamano aproximado:** 20 KB

### 4. schema.sql (Legacy)

**Descripcion:** Esquema original del proyecto

**Estado:** Obsoleto - Usar `schema_only.sql` en su lugar

**Tamano aproximado:** 18 KB

### 5. migracion_mejoras.sql (Legacy)

**Descripcion:** Migracion de mejoras anteriores

**Estado:** Solo para referencia historica

**Tamano aproximado:** 9 KB

### 6. migracion_incremental.sql (Legacy)

**Descripcion:** Migracion incremental anterior

**Estado:** Solo para referencia historica

**Tamano aproximado:** 5 KB

## Comparacion de Archivos

| Archivo | Estructura | Datos | Usuario Admin | Casos | Usuarios Prueba | Uso |
|---------|------------|-------|---------------|-------|-----------------|-----|
| schema_only.sql | SI | NO | NO | 0 | 0 | Produccion |
| mesa_servicios_backup_completo.sql | SI | SI | SI | 12 | 9 | Desarrollo/Pruebas |
| datos_prueba.sql | NO | SI | Actualiza | 12 | 9 | Agregar datos de prueba |

## Estructura de la Base de Datos

### Tablas Principales

1. **usuarios** - Usuarios del sistema
   - Campos: id, codigo, contrasena, correo, cedula, nombre_completo, perfil_id, area_id, servicio_id, activo

2. **perfiles** - Perfiles de acceso
   - Administrador
   - Soporte Profesional
   - Solicitante

3. **casos** - Casos/tickets del sistema
   - Campos: id, numero_caso, tipo, area_id, categoria_id, usuario_solicitante_id, descripcion, estado, prioridad

4. **areas** - Areas organizacionales
   - Campos: id, nombre, descripcion, area_padre_id, gestiona_solicitudes, activo

5. **categorias** - Categorias de casos
   - Campos: id, nombre, descripcion, area_id, activo

6. **servicios** - Servicios del hospital
   - Campos: id, nombre, descripcion, area_id, activo

7. **seguimientos** - Seguimientos de casos
   - Campos: id, caso_id, usuario_id, descripcion, fecha_creacion

8. **asignaciones_casos** - Asignacion de casos a tecnicos
   - Campos: id, caso_id, usuario_soporte_id, usuario_asigno_id, activo

9. **notificaciones** - Sistema de notificaciones
   - Campos: id, usuario_id, mensaje, tipo, leida, fecha_creacion

10. **archivos_adjuntos** - Archivos adjuntos a casos
    - Campos: id, caso_id, nombre_archivo, ruta_archivo, tamanio, fecha_subida

### Relaciones Principales

```
usuarios
    ├── perfiles (n:1)
    ├── areas (n:1)
    └── servicios (n:1)

casos
    ├── usuarios (solicitante) (n:1)
    ├── areas (n:1)
    ├── categorias (n:1)
    ├── servicios (n:1)
    ├── seguimientos (1:n)
    ├── asignaciones_casos (1:n)
    └── archivos_adjuntos (1:n)

areas
    ├── areas (auto-referencia para jerarquia)
    ├── categorias (1:n)
    └── servicios (1:n)
```

## Guias de Uso por Escenario

### Escenario 1: Instalacion Nueva en Produccion

**Objetivo:** Base de datos limpia para produccion

**Pasos:**
```bash
# 1. Crear base de datos
mysql -u root -p -e "CREATE DATABASE mesa_servicios_husrt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 2. Importar solo esquema
mysql -u root -p mesa_servicios_husrt < schema_only.sql

# 3. Crear usuario administrador manualmente
mysql -u root -p mesa_servicios_husrt
```

```sql
-- Insertar usuario administrador
INSERT INTO usuarios (codigo, contrasena, correo, cedula, nombre_completo, perfil_id, activo)
VALUES ('admin', '$2a$10$hash_de_password', 'admin@hospital.com', '1234567890', 'Administrador', 3, 1);
```

### Escenario 2: Instalacion para Desarrollo

**Objetivo:** Base de datos con datos de prueba

**Pasos:**
```bash
# 1. Crear base de datos
mysql -u root -p -e "CREATE DATABASE mesa_servicios_husrt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 2. Importar backup completo
mysql -u root -p mesa_servicios_husrt < mesa_servicios_backup_completo.sql

# 3. Verificar datos
mysql -u root -p mesa_servicios_husrt -e "SELECT COUNT(*) FROM usuarios; SELECT COUNT(*) FROM casos;"
```

### Escenario 3: Agregar Datos de Prueba a Base Existente

**Objetivo:** Poblar base existente con datos de prueba

**ADVERTENCIA:** Esto eliminara casos y usuarios existentes

**Pasos:**
```bash
# 1. Hacer backup primero
mysqldump -u root -p mesa_servicios_husrt > backup_antes_prueba.sql

# 2. Importar datos de prueba
mysql -u root -p mesa_servicios_husrt < datos_prueba.sql

# 3. Verificar
mysql -u root -p mesa_servicios_husrt -e "SELECT COUNT(*) FROM usuarios; SELECT COUNT(*) FROM casos;"
```

### Escenario 4: Migracion desde Servidor Antiguo

**Objetivo:** Migrar datos de instalacion existente

**Pasos:**
```bash
# 1. En servidor antiguo - Exportar datos
mysqldump -u root -p mesa_servicios_husrt > exportacion_servidor_antiguo.sql

# 2. Transferir archivo al nuevo servidor
scp exportacion_servidor_antiguo.sql usuario@nuevo_servidor:/tmp/

# 3. En nuevo servidor - Crear base de datos
mysql -u root -p -e "CREATE DATABASE mesa_servicios_husrt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 4. Importar datos
mysql -u root -p mesa_servicios_husrt < /tmp/exportacion_servidor_antiguo.sql
```

### Escenario 5: Restaurar desde Backup

**Objetivo:** Restaurar sistema desde un respaldo

**Pasos:**
```bash
# 1. Eliminar base de datos existente (CUIDADO)
mysql -u root -p -e "DROP DATABASE IF EXISTS mesa_servicios_husrt;"

# 2. Crear base de datos
mysql -u root -p -e "CREATE DATABASE mesa_servicios_husrt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 3. Restaurar backup
mysql -u root -p mesa_servicios_husrt < mesa_servicios_backup_completo.sql

# 4. Verificar integridad
mysql -u root -p mesa_servicios_husrt -e "SHOW TABLES; SELECT COUNT(*) FROM usuarios;"
```

## Mantenimiento

### Crear Backup

```bash
# Backup completo
mysqldump -u root -p mesa_servicios_husrt > backup_completo_$(date +%Y%m%d_%H%M%S).sql

# Solo estructura
mysqldump -u root -p --no-data mesa_servicios_husrt > backup_esquema_$(date +%Y%m%d_%H%M%S).sql

# Solo datos
mysqldump -u root -p --no-create-info mesa_servicios_husrt > backup_datos_$(date +%Y%m%d_%H%M%S).sql

# Tablas especificas
mysqldump -u root -p mesa_servicios_husrt usuarios casos > backup_usuarios_casos_$(date +%Y%m%d_%H%M%S).sql
```

### Verificar Integridad

```bash
mysql -u root -p mesa_servicios_husrt << EOF
-- Verificar tablas
SHOW TABLES;

-- Contar registros
SELECT 'usuarios' as tabla, COUNT(*) as registros FROM usuarios
UNION ALL
SELECT 'casos', COUNT(*) FROM casos
UNION ALL
SELECT 'areas', COUNT(*) FROM areas
UNION ALL
SELECT 'categorias', COUNT(*) FROM categorias;

-- Verificar relaciones
SELECT
    COUNT(*) as casos_sin_usuario
FROM casos c
LEFT JOIN usuarios u ON c.usuario_solicitante_id = u.id
WHERE u.id IS NULL;

-- Verificar indices
SHOW INDEX FROM casos;
EOF
```

### Optimizar Base de Datos

```bash
mysql -u root -p mesa_servicios_husrt << EOF
-- Optimizar tablas
OPTIMIZE TABLE usuarios;
OPTIMIZE TABLE casos;
OPTIMIZE TABLE seguimientos;
OPTIMIZE TABLE asignaciones_casos;

-- Analizar tablas
ANALYZE TABLE usuarios;
ANALYZE TABLE casos;

-- Reparar tablas (si es necesario)
REPAIR TABLE usuarios;
EOF
```

## Solución de Problemas

### Error: Access denied

```bash
# Verificar usuario y password
mysql -u root -p

# Resetear password de root MySQL (si es necesario)
sudo mysql_secure_installation
```

### Error: Database exists

```bash
# Eliminar base de datos existente
mysql -u root -p -e "DROP DATABASE mesa_servicios_husrt;"

# O usar IF NOT EXISTS en CREATE
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS mesa_servicios_husrt;"
```

### Error: Table already exists

```bash
# Eliminar todas las tablas primero
mysql -u root -p mesa_servicios_husrt -e "SET FOREIGN_KEY_CHECKS=0; DROP TABLE IF EXISTS usuarios, casos, areas, categorias, servicios, perfiles, seguimientos, asignaciones_casos, notificaciones, archivos_adjuntos, logs_auditoria, formatos, formularios, casos_datos_formatos, caso_logs, caso_asignaciones; SET FOREIGN_KEY_CHECKS=1;"

# Luego importar
mysql -u root -p mesa_servicios_husrt < schema_only.sql
```

### Error: Foreign key constraint fails

```bash
# Desactivar verificacion de claves foraneas temporalmente
mysql -u root -p mesa_servicios_husrt << EOF
SET FOREIGN_KEY_CHECKS=0;
SOURCE schema_only.sql;
SET FOREIGN_KEY_CHECKS=1;
EOF
```

### Archivo SQL corrupto

```bash
# Verificar integridad del archivo
head -20 schema_only.sql
tail -20 schema_only.sql

# Verificar encoding
file schema_only.sql

# Convertir encoding si es necesario
iconv -f ISO-8859-1 -t UTF-8 schema_only.sql > schema_only_utf8.sql
```

## Notas de Seguridad

1. **Contraseñas:** Todos los archivos SQL con datos usan hashes bcrypt para contraseñas

2. **Datos de Prueba:** Los datos de prueba son ficticios y para propositos de desarrollo

3. **Backups:** Almacenar backups en ubicacion segura y encriptada

4. **Acceso:** Restringir acceso a archivos SQL a personal autorizado

5. **Credenciales:** Cambiar contraseñas por defecto inmediatamente en produccion

## Informacion Tecnica

### Caracteristicas de MySQL

- **Motor:** InnoDB
- **Charset:** utf8mb4
- **Collation:** utf8mb4_unicode_ci
- **Version minima:** MySQL 8.0

### Tamanos Aproximados

- Base de datos vacia: 10 MB
- Con datos de prueba: 15 MB
- Estimado para 1 año de uso: 100-500 MB

### Indices Principales

- Indices primarios en todas las tablas
- Indices en claves foraneas
- Indices compuestos para busquedas frecuentes
- Indices en campos de fechas

## Referencias

Para mas informacion sobre la instalacion completa:
- `../INSTALACION_SERVIDOR.md` - Guia de instalacion
- `../REQUISITOS_SISTEMA.md` - Requisitos del sistema
- `../CREDENCIALES_PRUEBA.md` - Credenciales de usuarios de prueba
- `../DESPLIEGUE.md` - Guia completa de despliegue

## Contacto y Soporte

Para problemas con la base de datos:
1. Revisar logs de MySQL: `sudo journalctl -u mysql`
2. Verificar permisos de usuario
3. Revisar configuracion de MySQL
4. Consultar documentacion oficial de MySQL
