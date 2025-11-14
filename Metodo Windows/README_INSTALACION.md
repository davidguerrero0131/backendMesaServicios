# Mesa de Servicios HUSRT - Guia de Instalacion

## Descripcion

Sistema de Mesa de Servicios para el Hospital Universitario San Rafael de Tunja. Aplicacion web para gestion de tickets, casos y requerimientos internos.

**Tecnologias:**
- Backend: Node.js 20 + Express + MySQL
- Frontend: Angular 20
- Base de datos: MySQL 8.0+

---

## Inicio Rapido

### Linux (Automatico)

```bash
./install_completo.sh
./iniciar_red.sh
```

### Windows

```cmd
REM Ver INSTALACION_WINDOWS.md
iniciar.bat
```

---

## Documentacion Disponible

### Guias de Instalacion

| Documento | Plataforma | Descripcion |
|-----------|-----------|-------------|
| **INSTALACION_WINDOWS.md** | Windows 10/11 | Guia rapida para Windows |
| **INSTALACION_SERVIDOR.md** | Linux | Instalacion detallada para servidores Linux |
| **DESPLIEGUE.md** | Multiplataforma | Guia completa de despliegue |

### Documentacion Tecnica

| Documento | Contenido |
|-----------|-----------|
| **REQUISITOS_SISTEMA.md** | Hardware, software, compatibilidad |
| **CONFIGURACION_PUERTOS.md** | Firewall, red, proxy inverso |
| **database/README_DATABASE.md** | Archivos SQL, estructura DB, backups |
| **CREDENCIALES_PRUEBA.md** | Usuarios y contraseñas de prueba |
| **INDICE_DOCUMENTACION.md** | Indice completo de documentacion |

---

## Seleccion de Guia por Sistema Operativo

### Para Windows

1. Leer **INSTALACION_WINDOWS.md**
2. Ejecutar comandos paso a paso
3. Usar archivos `.bat` para gestion

**Archivos Windows:**
- `iniciar.bat` - Iniciar sistema
- `detener.bat` - Detener sistema
- `verificar.bat` - Verificar instalacion

### Para Linux

**Opcion A - Instalacion Automatica:**
```bash
./install_completo.sh
```

**Opcion B - Instalacion Manual:**
1. Leer **INSTALACION_SERVIDOR.md**
2. Seguir pasos detallados
3. Configurar segun necesidad

**Archivos Linux:**
- `install_completo.sh` - Instalacion automatica
- `iniciar_red.sh` - Iniciar sistema
- `detener_servidores.sh` - Detener sistema
- `verificar.sh` - Verificar instalacion

---

## Puertos Utilizados

| Puerto | Servicio | Acceso |
|--------|----------|--------|
| 3000 | Backend API | http://localhost:3000 |
| 4200 | Frontend | http://localhost:4200 |
| 3306 | MySQL | Solo localhost |

---

## Archivos de Base de Datos

Ubicacion: `database/`

| Archivo | Uso | Tamano |
|---------|-----|--------|
| **schema_only.sql** | Produccion (sin datos) | 19 KB |
| **mesa_servicios_backup_completo.sql** | Desarrollo (con datos prueba) | 41 KB |
| **datos_prueba.sql** | Agregar datos a DB existente | 20 KB |

**Importar:**

Linux:
```bash
mysql -u root -p mesa_servicios_husrt < database/schema_only.sql
```

Windows:
```cmd
mysql -u root -p mesa_servicios_husrt < database\schema_only.sql
```

---

## Credenciales de Prueba

Si importa `mesa_servicios_backup_completo.sql`:

- **Admin:** admin / HusrtAdmin2025!
- **Usuarios:** [codigo] / Husrt2025!

Ver detalles en **CREDENCIALES_PRUEBA.md**

---

## Estructura del Proyecto

```
mesa_servicios_husrt/
│
├── backend/              # API Node.js/Express
├── frontend/             # Aplicacion Angular
├── database/             # Scripts SQL
│
├── Scripts Linux
│   ├── install_completo.sh
│   ├── iniciar_red.sh
│   └── detener_servidores.sh
│
├── Scripts Windows
│   ├── iniciar.bat
│   ├── detener.bat
│   └── verificar.bat
│
└── Documentacion
    ├── INSTALACION_WINDOWS.md
    ├── INSTALACION_SERVIDOR.md
    ├── DESPLIEGUE.md
    ├── REQUISITOS_SISTEMA.md
    ├── CONFIGURACION_PUERTOS.md
    ├── CREDENCIALES_PRUEBA.md
    └── INDICE_DOCUMENTACION.md
```

---

## Requisitos Minimos

### Hardware
- CPU: 2 cores
- RAM: 4 GB
- Disco: 10 GB

### Software
- Node.js 20.x LTS
- MySQL 8.0+
- Angular CLI 20.x

---

## Instalacion Rapida por Plataforma

### Ubuntu/Debian

```bash
# Clonar/descargar proyecto
cd /opt/mesa_servicios_husrt

# Instalacion automatica
chmod +x install_completo.sh
./install_completo.sh

# Iniciar
./iniciar_red.sh
```

### Fedora/openSUSE

```bash
# Mismos comandos que Ubuntu
# El script detecta automaticamente el sistema
./install_completo.sh
```

### Windows 10/11

```cmd
REM 1. Instalar Node.js 20.x desde nodejs.org
REM 2. Instalar MySQL 8.0 desde mysql.com
REM 3. Instalar Angular CLI
npm install -g @angular/cli@20

REM 4. Configurar base de datos
mysql -u root -p < database\mesa_servicios_backup_completo.sql

REM 5. Configurar backend
cd backend
npm install
REM Crear archivo .env (ver INSTALACION_WINDOWS.md)

REM 6. Configurar frontend
cd ..\frontend
npm install

REM 7. Iniciar
cd ..
iniciar.bat
```

---

## Verificacion de Instalacion

### Linux
```bash
./verificar.sh
```

### Windows
```cmd
verificar.bat
```

### Manual
```bash
# Verificar Node.js
node --version

# Verificar MySQL
mysql --version

# Verificar Angular
ng version

# Verificar servicios
curl http://localhost:3000
curl http://localhost:4200
```

---

## Acceso al Sistema

### Local
- Frontend: http://localhost:4200
- Backend: http://localhost:3000

### Red Local

**Obtener IP:**

Linux:
```bash
hostname -I
```

Windows:
```cmd
ipconfig
```

**Acceder:**
- Frontend: http://[IP]:4200
- Backend: http://[IP]:3000

---

## Comandos Comunes

### Iniciar Sistema

Linux:
```bash
./iniciar_red.sh
```

Windows:
```cmd
iniciar.bat
```

### Detener Sistema

Linux:
```bash
./detener_servidores.sh
```

Windows:
```cmd
detener.bat
```

### Backup Base de Datos

Linux:
```bash
mysqldump -u root -p mesa_servicios_husrt > backup_$(date +%Y%m%d).sql
```

Windows:
```cmd
mysqldump -u root -p mesa_servicios_husrt > backup_%date:~-4,4%%date:~-10,2%%date:~-7,2%.sql
```

---

## Solucion de Problemas

### Puerto en Uso

Linux:
```bash
sudo lsof -i :3000
sudo kill -9 [PID]
```

Windows:
```cmd
netstat -ano | findstr :3000
taskkill /F /PID [PID]
```

### Error de Conexion a Base de Datos

1. Verificar MySQL corriendo
2. Verificar credenciales en `backend/.env`
3. Verificar base de datos creada

### No se Puede Acceder desde Red

1. Verificar firewall
2. Verificar misma red (ping)
3. Ver **CONFIGURACION_PUERTOS.md**

---

## Configuracion Adicional

### Firewall

Linux (firewalld):
```bash
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --permanent --add-port=4200/tcp
sudo firewall-cmd --reload
```

Windows (PowerShell como Admin):
```powershell
New-NetFirewallRule -DisplayName "Mesa Servicios Backend" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
New-NetFirewallRule -DisplayName "Mesa Servicios Frontend" -Direction Inbound -LocalPort 4200 -Protocol TCP -Action Allow
```

---

## Soporte

Para problemas durante la instalacion:

1. Revisar documentacion especifica de plataforma
2. Verificar logs en consola/CMD
3. Ejecutar script de verificacion
4. Consultar secciones de solucion de problemas

---

## Informacion del Proyecto

- **Nombre:** Mesa de Servicios HUSRT
- **Version:** 1.0
- **Backend:** Node.js 20 + Express 4
- **Frontend:** Angular 20
- **Base de datos:** MySQL 8.0+
- **Licencia:** Privado

---

## Archivos Importantes

### Configuracion Backend
- `backend/.env` - Variables de entorno (crear manualmente)
- `backend/package.json` - Dependencias Node.js

### Configuracion Frontend
- `frontend/src/environments/` - Entornos Angular
- `frontend/package.json` - Dependencias Angular

### Base de Datos
- `database/schema_only.sql` - Esquema produccion
- `database/mesa_servicios_backup_completo.sql` - Con datos prueba

---

## Notas de Seguridad

1. Cambiar contraseñas por defecto en produccion
2. No exponer puerto 3306 (MySQL) a internet
3. Configurar HTTPS en produccion
4. Actualizar dependencias regularmente
5. Hacer backups periodicos

---

## Proximos Pasos Despues de Instalar

1. Acceder a http://localhost:4200
2. Login con credenciales (ver CREDENCIALES_PRUEBA.md)
3. Explorar funcionalidades
4. Crear usuarios adicionales
5. Configurar areas y categorias propias
6. Comenzar a crear casos

---

Documento creado: 2025-10-31
Ultima actualizacion: 2025-10-31
