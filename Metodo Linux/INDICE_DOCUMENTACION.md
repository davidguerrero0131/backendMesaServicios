# Indice de Documentacion - Mesa de Servicios HUSRT

## Resumen

Este documento proporciona un indice completo de toda la documentacion, scripts y archivos de base de datos disponibles para el despliegue del sistema Mesa de Servicios HUSRT.

---

## Documentacion Principal

### 1. DESPLIEGUE.md (13 KB)
**Descripcion:** Guia principal de despliegue e indice general del sistema

**Contenido:**
- Introduccion al sistema
- Inicio rapido
- Estructura del proyecto
- Componentes del sistema (Backend, Frontend, Base de datos)
- Proceso de instalacion completo (7 fases)
- Scripts utiles
- Configuraciones por entorno
- Mantenimiento
- Checklist de despliegue

**Cuando usarlo:** Primera lectura obligatoria antes de comenzar la instalacion

---

### 2. INSTALACION_SERVIDOR.md (10 KB)
**Descripcion:** Guia detallada de instalacion paso a paso

**Contenido:**
- Requisitos del sistema (minimos y recomendados)
- Metodo 1: Instalacion automatica
- Metodo 2: Instalacion manual detallada
- Configuracion post-instalacion
- Configuracion de firewall (firewalld, UFW, iptables)
- Configuracion de red
- Solucion de problemas completa
- Comandos utiles

**Cuando usarlo:** Durante el proceso de instalacion en servidor nuevo

---

### 3. REQUISITOS_SISTEMA.md (9 KB)
**Descripcion:** Especificaciones tecnicas y requisitos del sistema

**Contenido:**
- Requisitos de hardware (desarrollo y produccion)
- Requisitos de software (SO, Node.js, MySQL, Angular)
- Requisitos de red (puertos, conectividad)
- Dependencias del sistema
- Dependencias del proyecto
- Compatibilidad (navegadores, SO, bases de datos)
- Estimaciones de recursos (CPU, RAM, Disco)
- Script de verificacion de requisitos

**Cuando usarlo:** Antes de comenzar la instalacion para verificar compatibilidad

---

### 4. CONFIGURACION_PUERTOS.md (13 KB)
**Descripcion:** Configuracion detallada de puertos y red

**Contenido:**
- Tabla de puertos utilizados (3000, 4200, 3306)
- Detalles de cada puerto
- Configuracion de firewall (firewalld, UFW, iptables)
- Configuracion de red local (IP estatica, DNS)
- Configuracion de red externa (port forwarding, DNS, SSL)
- Configuracion de proxy inverso (Nginx, Apache)
- Solucion de problemas de red
- Comandos utiles de red
- Mejores practicas

**Cuando usarlo:** Para configurar acceso en red y firewall

---

### 5. CREDENCIALES_PRUEBA.md (4 KB)
**Descripcion:** Credenciales de usuarios de prueba

**Contenido:**
- Contrasena actualizada del administrador
- Lista de 9 usuarios de prueba
- Detalles de cada usuario (codigo, correo, perfil, area)
- Lista de 12 casos de prueba creados
- Areas y categorias adicionales
- Resumen de cambios realizados
- Informacion de acceso al sistema

**Cuando usarlo:** Cuando se importan datos de prueba para desarrollo

---

### 6. database/README_DATABASE.md (13 KB)
**Descripcion:** Documentacion completa de archivos de base de datos

**Contenido:**
- Descripcion de cada archivo SQL
- Comparacion de archivos
- Estructura de la base de datos (16 tablas)
- Relaciones principales
- Guias de uso por 5 escenarios diferentes
- Comandos de mantenimiento (backup, verificacion, optimizacion)
- Solucion de problemas
- Notas de seguridad
- Informacion tecnica

**Cuando usarlo:** Para entender y gestionar los archivos de base de datos

---

## Scripts de Instalacion y Gestion

### 1. install_completo.sh (12 KB)
**Descripcion:** Script de instalacion automatica completa

**Funcionalidad:**
- Detecta sistema operativo automaticamente
- Instala Node.js, MySQL, Angular CLI
- Instala dependencias del backend y frontend
- Configura base de datos (crea DB, importa SQL)
- Crea y configura archivo .env
- Verifica puertos disponibles
- Configura firewall (opcional)
- Muestra resumen completo al finalizar

**Uso:**
```bash
chmod +x install_completo.sh
./install_completo.sh
```

**Sistemas soportados:**
- Ubuntu/Debian
- Fedora/RHEL/CentOS
- openSUSE

---

### 2. iniciar_red.sh (3 KB)
**Descripcion:** Inicia el sistema en modo red local

**Funcionalidad:**
- Obtiene IP local del servidor
- Inicia backend (Node.js)
- Inicia frontend (Angular)
- Muestra URLs de acceso (local y red)
- Guarda PIDs de procesos

**Uso:**
```bash
./iniciar_red.sh
```

---

### 3. detener_servidores.sh (1 KB)
**Descripcion:** Detiene todos los servicios del sistema

**Funcionalidad:**
- Mata procesos en puertos 3000 y 4200
- Limpia archivos PID
- Confirma detencion de servicios

**Uso:**
```bash
./detener_servidores.sh
```

---

### 4. verificar.sh (4 KB)
**Descripcion:** Verifica el estado del sistema

**Funcionalidad:**
- Verifica MySQL corriendo
- Verifica Node.js instalado
- Verifica Angular CLI instalado
- Verifica puertos en uso
- Verifica procesos activos
- Muestra resumen del estado

**Uso:**
```bash
./verificar.sh
```

---

## Archivos de Base de Datos

### 1. schema_only.sql (19 KB)
**Descripcion:** Solo estructura de tablas, sin datos

**Contiene:**
- 16 tablas con estructura completa
- Indices y claves primarias
- Claves foraneas y relaciones
- NO contiene datos

**Uso:** Instalacion en produccion con base limpia

**Importar:**
```bash
mysql -u root -p mesa_servicios_husrt < database/schema_only.sql
```

---

### 2. mesa_servicios_backup_completo.sql (41 KB)
**Descripcion:** Backup completo con estructura y datos de prueba

**Contiene:**
- Todas las tablas con estructura
- 10 usuarios (1 admin + 9 usuarios de prueba)
- 12 casos de ejemplo
- 15 areas organizacionales
- 55 categorias de casos
- 61 servicios hospitalarios
- 3 perfiles de acceso

**Uso:** Desarrollo, pruebas, demostraciones

**Importar:**
```bash
mysql -u root -p mesa_servicios_husrt < database/mesa_servicios_backup_completo.sql
```

**Credenciales incluidas:**
- Admin: admin / HusrtAdmin2025!
- Usuarios: ver CREDENCIALES_PRUEBA.md

---

### 3. datos_prueba.sql (20 KB)
**Descripcion:** Script para agregar datos de prueba

**Contiene:**
- Actualiza contrasena del admin
- Limpia casos y usuarios existentes
- Crea areas adicionales
- Crea categorias adicionales
- Crea 9 usuarios de prueba
- Crea 12 casos de ejemplo

**Uso:** Agregar datos de prueba a base existente

**ADVERTENCIA:** Elimina casos y usuarios existentes (excepto admin)

**Importar:**
```bash
mysql -u root -p mesa_servicios_husrt < database/datos_prueba.sql
```

---

### 4. schema.sql (18 KB) - LEGACY
**Descripcion:** Esquema original del proyecto

**Estado:** Obsoleto - Usar schema_only.sql en su lugar

---

### 5. migracion_mejoras.sql (9 KB) - LEGACY
**Descripcion:** Migracion de mejoras anteriores

**Estado:** Solo para referencia historica

---

### 6. migracion_incremental.sql (5 KB) - LEGACY
**Descripcion:** Migracion incremental anterior

**Estado:** Solo para referencia historica

---

## Guias de Lectura Segun Necesidad

### Para Instalacion Nueva en Servidor

**Orden de lectura:**
1. REQUISITOS_SISTEMA.md - Verificar compatibilidad
2. DESPLIEGUE.md - Vision general
3. INSTALACION_SERVIDOR.md - Guia paso a paso
4. CONFIGURACION_PUERTOS.md - Configuracion de red
5. database/README_DATABASE.md - Entender archivos SQL

**Archivos a usar:**
- install_completo.sh (instalacion automatica)
- schema_only.sql (para produccion)
- mesa_servicios_backup_completo.sql (para pruebas)

---

### Para Desarrollo Local

**Orden de lectura:**
1. REQUISITOS_SISTEMA.md - Verificar requisitos
2. DESPLIEGUE.md - Entender estructura
3. CREDENCIALES_PRUEBA.md - Credenciales de acceso

**Archivos a usar:**
- install_completo.sh
- mesa_servicios_backup_completo.sql
- iniciar_red.sh
- detener_servidores.sh

---

### Para Configuracion de Red

**Orden de lectura:**
1. CONFIGURACION_PUERTOS.md - Configuracion completa
2. INSTALACION_SERVIDOR.md (seccion de firewall)

**Comandos a usar:**
- Ver CONFIGURACION_PUERTOS.md para comandos especificos

---

### Para Mantenimiento

**Orden de lectura:**
1. DESPLIEGUE.md (seccion de mantenimiento)
2. database/README_DATABASE.md (backups y optimizacion)

**Scripts a usar:**
- verificar.sh
- Comandos de backup en README_DATABASE.md

---

## Estructura de Directorios

```
mesa_servicios_husrt/
│
├── Documentacion (Raiz)
│   ├── DESPLIEGUE.md                    # Guia principal
│   ├── INSTALACION_SERVIDOR.md          # Instalacion paso a paso
│   ├── REQUISITOS_SISTEMA.md            # Requisitos tecnicos
│   ├── CONFIGURACION_PUERTOS.md         # Configuracion de red
│   ├── CREDENCIALES_PRUEBA.md           # Credenciales de prueba
│   └── INDICE_DOCUMENTACION.md          # Este archivo
│
├── Scripts
│   ├── install_completo.sh              # Instalacion automatica
│   ├── iniciar_red.sh                   # Iniciar sistema
│   ├── detener_servidores.sh            # Detener sistema
│   └── verificar.sh                     # Verificar estado
│
├── Base de Datos (database/)
│   ├── README_DATABASE.md               # Documentacion de DB
│   ├── schema_only.sql                  # Solo estructura
│   ├── mesa_servicios_backup_completo.sql  # Backup completo
│   ├── datos_prueba.sql                 # Datos de prueba
│   └── [archivos legacy]                # Archivos historicos
│
├── Backend (backend/)
│   ├── src/                             # Codigo fuente
│   ├── package.json                     # Dependencias
│   └── .env                             # Configuracion (crear)
│
└── Frontend (frontend/)
    ├── src/                             # Codigo fuente
    ├── package.json                     # Dependencias
    └── angular.json                     # Configuracion Angular
```

---

## Checklist de Documentacion

### Antes de Instalar
- [ ] Leer REQUISITOS_SISTEMA.md completo
- [ ] Verificar que el servidor cumple requisitos
- [ ] Leer DESPLIEGUE.md (seccion "Inicio Rapido")
- [ ] Decidir: produccion o desarrollo

### Durante la Instalacion
- [ ] Seguir INSTALACION_SERVIDOR.md paso a paso
- [ ] Ejecutar install_completo.sh O seguir pasos manuales
- [ ] Importar SQL apropiado (schema_only.sql o backup completo)
- [ ] Configurar .env del backend
- [ ] Seguir CONFIGURACION_PUERTOS.md para firewall

### Despues de Instalar
- [ ] Verificar con ./verificar.sh
- [ ] Iniciar con ./iniciar_red.sh
- [ ] Probar acceso local y en red
- [ ] Revisar CREDENCIALES_PRUEBA.md si se usaron datos de prueba
- [ ] Documentar configuracion especifica del servidor

---

## Comandos Rapidos de Referencia

### Instalacion Completa
```bash
./install_completo.sh
```

### Iniciar Sistema
```bash
./iniciar_red.sh
```

### Detener Sistema
```bash
./detener_servidores.sh
```

### Verificar Estado
```bash
./verificar.sh
```

### Importar Base de Datos

Produccion (limpia):
```bash
mysql -u root -p mesa_servicios_husrt < database/schema_only.sql
```

Desarrollo (con datos):
```bash
mysql -u root -p mesa_servicios_husrt < database/mesa_servicios_backup_completo.sql
```

### Crear Backup
```bash
mysqldump -u root -p mesa_servicios_husrt > backup_$(date +%Y%m%d_%H%M%S).sql
```

---

## Informacion de Contacto y Soporte

### Documentacion
- Todos los archivos MD estan en formato Markdown
- No contienen emoticones (formato profesional)
- Incluyen ejemplos de codigo y comandos

### Soporte
1. Revisar documentacion relevante
2. Verificar logs del sistema
3. Consultar seccion "Solucion de Problemas" en cada documento
4. Contactar administrador del sistema

---

## Notas Importantes

1. **Sin Emoticones:** Toda la documentacion fue creada sin emoticones para uso profesional

2. **Actualizacion:** Los archivos de backup fueron exportados el 2025-10-31

3. **Credenciales:** Las credenciales de prueba NO deben usarse en produccion

4. **Backup:** Siempre crear backup antes de realizar cambios importantes

5. **Firewall:** Configurar firewall apropiadamente segun entorno

---

## Version de Documentacion

- Version: 1.0
- Fecha: 2025-10-31
- Sistema: Mesa de Servicios HUSRT
- Autor: Sistema automatizado de documentacion

---

## Resumen de Tamanos

| Tipo | Cantidad | Tamano Total |
|------|----------|--------------|
| Documentacion MD | 7 archivos | ~60 KB |
| Scripts SH | 4 archivos | ~20 KB |
| Archivos SQL | 6 archivos | ~120 KB |
| **Total** | **17 archivos** | **~200 KB** |

---

Este indice proporciona una vista completa de toda la documentacion disponible para el despliegue del sistema Mesa de Servicios HUSRT.
