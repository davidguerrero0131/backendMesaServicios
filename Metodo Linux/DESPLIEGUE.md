# Guia de Despliegue - Mesa de Servicios HUSRT

## Introduccion

Este documento proporciona una guia completa para desplegar el sistema Mesa de Servicios HUSRT en un servidor nuevo. El sistema consta de tres componentes principales:

- **Backend**: API REST construida con Node.js y Express
- **Frontend**: Aplicacion web construida con Angular 20
- **Base de datos**: MySQL 8.0+

## Documentacion Disponible

El proyecto incluye la siguiente documentacion:

| Documento | Descripcion |
|-----------|-------------|
| `INSTALACION_SERVIDOR.md` | Guia completa de instalacion paso a paso |
| `REQUISITOS_SISTEMA.md` | Requisitos de hardware y software detallados |
| `CONFIGURACION_PUERTOS.md` | Configuracion de puertos, firewall y red |
| `CREDENCIALES_PRUEBA.md` | Credenciales de usuarios de prueba |
| `DESPLIEGUE.md` | Este documento - Indice general |

## Inicio Rapido

### Opcion 1: Instalacion Automatica (Recomendado)

```bash
# 1. Clonar o transferir el proyecto
cd /opt
git clone [URL] mesa_servicios_husrt
cd mesa_servicios_husrt

# 2. Ejecutar script de instalacion
chmod +x install_completo.sh
./install_completo.sh

# 3. Iniciar el sistema
./iniciar_red.sh
```

### Opcion 2: Instalacion Manual

Siga la guia detallada en `INSTALACION_SERVIDOR.md`

## Estructura del Proyecto

```
mesa_servicios_husrt/
├── backend/                      # Backend Node.js/Express
│   ├── src/
│   │   ├── server.js            # Punto de entrada
│   │   ├── config/              # Configuraciones
│   │   ├── controllers/         # Controladores
│   │   ├── models/              # Modelos de datos
│   │   ├── routes/              # Rutas de API
│   │   ├── middleware/          # Middleware personalizado
│   │   └── utils/               # Utilidades
│   ├── uploads/                 # Archivos subidos
│   ├── package.json            # Dependencias backend
│   └── .env                    # Configuracion (crear)
│
├── frontend/                    # Frontend Angular
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/     # Componentes Angular
│   │   │   ├── services/       # Servicios
│   │   │   ├── guards/         # Guards de rutas
│   │   │   └── interceptors/   # Interceptores HTTP
│   │   └── environments/       # Configuraciones de entorno
│   ├── package.json           # Dependencias frontend
│   └── angular.json           # Configuracion Angular
│
├── database/                    # Scripts de base de datos
│   ├── schema.sql              # Esquema base original
│   ├── schema_only.sql         # Esquema actualizado sin datos
│   ├── mesa_servicios_backup_completo.sql  # DB con datos de prueba
│   ├── datos_prueba.sql        # Solo datos de prueba
│   └── migracion_*.sql         # Migraciones anteriores
│
├── install_completo.sh         # Script de instalacion automatica
├── iniciar_red.sh              # Iniciar sistema
├── detener_servidores.sh       # Detener sistema
├── verificar.sh                # Verificar instalacion
│
└── docs/                        # Documentacion
    ├── INSTALACION_SERVIDOR.md
    ├── REQUISITOS_SISTEMA.md
    ├── CONFIGURACION_PUERTOS.md
    ├── CREDENCIALES_PRUEBA.md
    └── DESPLIEGUE.md
```

## Componentes del Sistema

### 1. Backend (Puerto 3000)

**Tecnologias:**
- Node.js 20.x
- Express.js 4.x
- MySQL2 (driver)
- JWT para autenticacion
- Bcryptjs para hash de contraseñas
- Multer para subida de archivos

**Endpoints principales:**
- `/api/auth` - Autenticacion
- `/api/usuarios` - Gestion de usuarios
- `/api/casos` - Gestion de casos
- `/api/areas` - Gestion de areas
- `/api/categorias` - Gestion de categorias
- `/api/servicios` - Gestion de servicios
- `/api/seguimientos` - Seguimientos de casos
- `/api/notificaciones` - Sistema de notificaciones

**Configuracion:**
Archivo `.env` requerido con:
```env
PORT=3000
NODE_ENV=production
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=su_password
DB_NAME=mesa_servicios_husrt
JWT_SECRET=clave_secreta_generada
JWT_EXPIRES_IN=24h
UPLOAD_DIR=uploads
MAX_FILE_SIZE=10485760
FRONTEND_URL=http://localhost:4200
```

### 2. Frontend (Puerto 4200)

**Tecnologias:**
- Angular 20.x
- TypeScript 5.x
- RxJS 7.x
- Angular Router
- HTTP Client

**Modulos principales:**
- Dashboard
- Gestion de Casos
- Gestion de Usuarios
- Gestion de Areas/Categorias/Servicios
- Autenticacion
- Reportes

**Perfiles de usuario:**
- **Administrador**: Acceso completo al sistema
- **Soporte Profesional**: Gestion de casos de su area
- **Solicitante**: Creacion y seguimiento de casos propios

### 3. Base de Datos (Puerto 3306)

**Motor:** MySQL 8.0+

**Tablas principales:**
- `usuarios` - Usuarios del sistema
- `perfiles` - Perfiles de acceso
- `casos` - Casos/tickets
- `areas` - Areas del hospital
- `categorias` - Categorias de casos
- `servicios` - Servicios del hospital
- `seguimientos` - Seguimientos de casos
- `asignaciones_casos` - Asignacion de casos a tecnicos
- `notificaciones` - Sistema de notificaciones
- `archivos_adjuntos` - Archivos adjuntos
- `logs_auditoria` - Auditoria del sistema

**Archivos SQL disponibles:**

1. `schema_only.sql` - Solo estructura de tablas (base de datos limpia)
2. `mesa_servicios_backup_completo.sql` - Estructura + datos de prueba
3. `datos_prueba.sql` - Script para insertar datos de prueba

## Proceso de Instalacion Completo

### Fase 1: Preparacion

1. **Verificar requisitos del sistema**
   ```bash
   ./verificar_requisitos.sh
   ```

2. **Leer documentacion**
   - `REQUISITOS_SISTEMA.md` - Requisitos minimos y recomendados
   - `INSTALACION_SERVIDOR.md` - Pasos de instalacion

### Fase 2: Instalacion de Dependencias

1. **Instalar Node.js 20.x**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

2. **Instalar MySQL 8.0+**
   ```bash
   sudo apt-get install -y mysql-server
   sudo mysql_secure_installation
   ```

3. **Instalar Angular CLI**
   ```bash
   sudo npm install -g @angular/cli@20
   ```

### Fase 3: Configuracion de Base de Datos

1. **Crear base de datos**
   ```bash
   mysql -u root -p
   ```
   ```sql
   CREATE DATABASE mesa_servicios_husrt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   EXIT;
   ```

2. **Importar esquema**

   Opcion A - Base de datos limpia:
   ```bash
   mysql -u root -p mesa_servicios_husrt < database/schema_only.sql
   ```

   Opcion B - Con datos de prueba:
   ```bash
   mysql -u root -p mesa_servicios_husrt < database/mesa_servicios_backup_completo.sql
   ```

### Fase 4: Configuracion de Backend

1. **Instalar dependencias**
   ```bash
   cd backend
   npm install
   ```

2. **Crear archivo .env**
   ```bash
   nano .env
   ```
   Ver contenido en seccion "Componentes del Sistema"

3. **Crear directorio de uploads**
   ```bash
   mkdir -p uploads
   chmod 755 uploads
   ```

### Fase 5: Configuracion de Frontend

1. **Instalar dependencias**
   ```bash
   cd frontend
   npm install
   ```

2. **Verificar configuracion**
   ```bash
   cat src/environments/environment.ts
   ```

### Fase 6: Configuracion de Red

1. **Configurar firewall**

   Firewalld:
   ```bash
   sudo firewall-cmd --permanent --add-port=3000/tcp
   sudo firewall-cmd --permanent --add-port=4200/tcp
   sudo firewall-cmd --reload
   ```

   UFW:
   ```bash
   sudo ufw allow 3000/tcp
   sudo ufw allow 4200/tcp
   ```

2. **Ver documentacion completa**
   ```bash
   cat CONFIGURACION_PUERTOS.md
   ```

### Fase 7: Iniciar Sistema

1. **Iniciar servicios**
   ```bash
   cd /opt/mesa_servicios_husrt
   ./iniciar_red.sh
   ```

2. **Verificar que esten corriendo**
   ```bash
   # Backend
   curl http://localhost:3000/api/health

   # Frontend
   curl http://localhost:4200
   ```

### Fase 8: Acceso al Sistema

1. **Desde el servidor**
   - Frontend: http://localhost:4200
   - Backend: http://localhost:3000

2. **Desde la red local**
   - Frontend: http://[IP_SERVIDOR]:4200
   - Backend: http://[IP_SERVIDOR]:3000

3. **Credenciales**

   Si importo datos de prueba:
   - Admin: `admin` / `HusrtAdmin2025!`
   - Ver mas en `CREDENCIALES_PRUEBA.md`

   Si usa base limpia:
   - Debe crear usuario administrador manualmente

## Scripts Utiles

### iniciar_red.sh

Inicia el backend y frontend en modo desarrollo:
```bash
./iniciar_red.sh
```

Muestra:
- IP del servidor
- URLs de acceso
- Estado de inicio

### detener_servidores.sh

Detiene todos los procesos del sistema:
```bash
./detener_servidores.sh
```

### verificar.sh

Verifica el estado del sistema:
```bash
./verificar.sh
```

Muestra:
- Estado de MySQL
- Estado de Node.js
- Estado de puertos
- Estado de procesos

### install_completo.sh

Script de instalacion automatica completa:
```bash
./install_completo.sh
```

Realiza:
- Deteccion de sistema operativo
- Instalacion de dependencias
- Configuracion de base de datos
- Configuracion de backend/frontend
- Configuracion de firewall
- Verificacion final

## Configuraciones por Entorno

### Desarrollo

```bash
# Backend
cd backend
NODE_ENV=development npm start

# Frontend
cd frontend
ng serve --host 0.0.0.0
```

**Caracteristicas:**
- Hot reload activado
- Logs detallados
- Sin minificacion
- Source maps disponibles

### Produccion

**Backend:**
```bash
cd backend
NODE_ENV=production node src/server.js
```

**Frontend:**
```bash
cd frontend
ng build --configuration production
# Servir con Nginx o Apache
```

**Caracteristicas:**
- Codigo minificado
- Logs reducidos
- Optimizaciones activadas
- Sin source maps

## Mantenimiento

### Backup de Base de Datos

```bash
# Crear backup
mysqldump -u root -p mesa_servicios_husrt > backup_$(date +%Y%m%d_%H%M%S).sql

# Restaurar backup
mysql -u root -p mesa_servicios_husrt < backup_20250131_120000.sql
```

### Actualizacion de Dependencias

```bash
# Backend
cd backend
npm update
npm audit fix

# Frontend
cd frontend
npm update
npm audit fix
```

### Logs

```bash
# Ver logs de MySQL
sudo journalctl -u mysql

# Ver logs del sistema
sudo journalctl -f

# Ver logs de procesos Node
ps aux | grep node
```

## Solucion de Problemas

### Backend no inicia

1. Verificar MySQL corriendo
2. Verificar credenciales en .env
3. Verificar puerto 3000 disponible
4. Ver logs de error

### Frontend no inicia

1. Verificar Angular CLI instalado
2. Verificar dependencias instaladas
3. Verificar puerto 4200 disponible
4. Limpiar cache: `rm -rf node_modules package-lock.json && npm install`

### No se puede acceder desde otra computadora

1. Verificar firewall
2. Verificar que el servicio escuche en 0.0.0.0
3. Verificar conectividad de red
4. Ver `CONFIGURACION_PUERTOS.md`

### Error de conexion a base de datos

1. Verificar MySQL corriendo: `sudo systemctl status mysql`
2. Verificar credenciales en .env
3. Probar conexion: `mysql -u root -p mesa_servicios_husrt`
4. Verificar permisos de usuario

## Checklist de Despliegue

### Pre-Despliegue

- [ ] Requisitos de hardware verificados
- [ ] Sistema operativo soportado
- [ ] Conexion a internet disponible
- [ ] Acceso root/sudo disponible
- [ ] Documentacion leida

### Durante el Despliegue

- [ ] Node.js instalado y verificado
- [ ] MySQL instalado y configurado
- [ ] Angular CLI instalado
- [ ] Base de datos creada
- [ ] Esquema importado
- [ ] Backend configurado (.env)
- [ ] Frontend configurado
- [ ] Dependencias instaladas
- [ ] Firewall configurado
- [ ] Sistema iniciado

### Post-Despliegue

- [ ] Acceso local verificado
- [ ] Acceso en red verificado
- [ ] Login funcional
- [ ] API respondiendo
- [ ] Base de datos accesible
- [ ] Archivos adjuntos funcionan
- [ ] Logs revisados
- [ ] Backup configurado
- [ ] Documentacion actualizada
- [ ] Usuarios informados

## Soporte y Contacto

Para problemas durante la instalacion o despliegue:

1. Consultar documentacion en orden:
   - `INSTALACION_SERVIDOR.md`
   - `REQUISITOS_SISTEMA.md`
   - `CONFIGURACION_PUERTOS.md`

2. Revisar seccion "Solucion de Problemas" en cada documento

3. Verificar logs del sistema

4. Contactar al administrador del sistema

## Referencias

- Node.js: https://nodejs.org/
- Angular: https://angular.io/
- MySQL: https://www.mysql.com/
- Express.js: https://expressjs.com/

## Version

- Documento: v1.0
- Sistema: Mesa de Servicios HUSRT
- Fecha: 2025-10-31
