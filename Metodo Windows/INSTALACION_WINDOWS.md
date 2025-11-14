# Instalacion en Windows - Mesa de Servicios HUSRT

## Requisitos Previos

- Windows 10/11 (64-bit)
- 8 GB RAM minimo
- 20 GB espacio en disco
- Permisos de administrador

---

## Paso 1: Instalar Node.js

1. Descargar Node.js 20.x LTS desde: https://nodejs.org/
2. Ejecutar el instalador descargado
3. Marcar la opcion "Automatically install the necessary tools"
4. Completar la instalacion

**Verificar:**
```cmd
node --version
npm --version
```

---

## Paso 2: Instalar MySQL

1. Descargar MySQL Installer desde: https://dev.mysql.com/downloads/installer/
2. Elegir "mysql-installer-community"
3. Ejecutar el instalador
4. Seleccionar "Developer Default"
5. Configurar root password (anotar para uso posterior)
6. Completar la instalacion

**Verificar:**
```cmd
mysql --version
```

---

## Paso 3: Instalar Angular CLI

```cmd
npm install -g @angular/cli@20
```

**Verificar:**
```cmd
ng version
```

---

## Paso 4: Obtener el Proyecto

**Opcion A - Descargar ZIP:**
1. Descargar el proyecto como ZIP
2. Extraer en `C:\mesa_servicios_husrt`

**Opcion B - Git:**
```cmd
cd C:\
git clone [URL_REPOSITORIO] mesa_servicios_husrt
```

---

## Paso 5: Configurar Base de Datos

### Crear Base de Datos

1. Abrir MySQL Command Line Client
2. Ingresar password de root
3. Ejecutar:

```sql
CREATE DATABASE mesa_servicios_husrt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### Importar Esquema

**Para Produccion (sin datos):**
```cmd
cd C:\mesa_servicios_husrt\database
mysql -u root -p mesa_servicios_husrt < schema_only.sql
```

**Para Desarrollo (con datos de prueba):**
```cmd
cd C:\mesa_servicios_husrt\database
mysql -u root -p mesa_servicios_husrt < mesa_servicios_backup_completo.sql
```

---

## Paso 6: Configurar Backend

### Instalar Dependencias

```cmd
cd C:\mesa_servicios_husrt\backend
npm install
```

### Crear Archivo .env

Crear archivo `C:\mesa_servicios_husrt\backend\.env` con:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=TU_PASSWORD_MYSQL
DB_NAME=mesa_servicios_husrt

JWT_SECRET=clave_secreta_segura_cambiar_en_produccion_12345
JWT_EXPIRES_IN=24h

UPLOAD_DIR=uploads
MAX_FILE_SIZE=10485760

FRONTEND_URL=http://localhost:4200
```

### Crear Directorio de Uploads

```cmd
cd C:\mesa_servicios_husrt\backend
mkdir uploads
```

---

## Paso 7: Configurar Frontend

```cmd
cd C:\mesa_servicios_husrt\frontend
npm install
```

---

## Paso 8: Configurar Firewall

### Permitir Puertos en Windows Firewall

**Metodo 1 - Interfaz Grafica:**
1. Abrir "Windows Defender Firewall"
2. Click en "Advanced settings"
3. Click en "Inbound Rules" > "New Rule"
4. Seleccionar "Port" > Next
5. TCP, puerto 3000 > Next
6. Allow the connection > Next
7. Aplicar a todos los perfiles > Next
8. Nombre: "Mesa Servicios Backend" > Finish
9. Repetir para puerto 4200 (Frontend)

**Metodo 2 - PowerShell (como Administrador):**
```powershell
New-NetFirewallRule -DisplayName "Mesa Servicios Backend" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
New-NetFirewallRule -DisplayName "Mesa Servicios Frontend" -Direction Inbound -LocalPort 4200 -Protocol TCP -Action Allow
```

---

## Paso 9: Iniciar el Sistema

### Opcion A - Scripts Automaticos

**Iniciar Backend:**
```cmd
cd C:\mesa_servicios_husrt\backend
npm start
```

**Iniciar Frontend (nueva ventana CMD):**
```cmd
cd C:\mesa_servicios_husrt\frontend
ng serve --host 0.0.0.0
```

### Opcion B - Archivo BAT

Crear `C:\mesa_servicios_husrt\iniciar.bat`:

```batch
@echo off
echo Iniciando Mesa de Servicios HUSRT
echo.

REM Obtener IP local
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do set IP=%%a
set IP=%IP:~1%

echo IP del servidor: %IP%
echo.

echo Iniciando Backend...
start "Backend" cmd /k "cd /d C:\mesa_servicios_husrt\backend && npm start"
timeout /t 5 /nobreak >nul

echo Iniciando Frontend...
start "Frontend" cmd /k "cd /d C:\mesa_servicios_husrt\frontend && ng serve --host 0.0.0.0"
timeout /t 10 /nobreak >nul

echo.
echo ============================================================
echo SISTEMA INICIADO
echo ============================================================
echo.
echo Frontend Local:  http://localhost:4200
echo Backend Local:   http://localhost:3000
echo.
echo Frontend Red:    http://%IP%:4200
echo Backend Red:     http://%IP%:3000
echo.
pause
```

**Ejecutar:**
```cmd
C:\mesa_servicios_husrt\iniciar.bat
```

---

## Paso 10: Acceder al Sistema

### Desde la Misma Computadora

- Frontend: http://localhost:4200
- Backend: http://localhost:3000

### Desde Otra Computadora en la Red

1. Obtener IP de Windows:
```cmd
ipconfig
```

2. Buscar "IPv4 Address" (ejemplo: 192.168.1.100)

3. Acceder desde otra computadora:
- Frontend: http://192.168.1.100:4200
- Backend: http://192.168.1.100:3000

### Credenciales

**Si importo datos de prueba:**
- Usuario: `admin`
- Password: `HusrtAdmin2025!`

**Si uso base limpia:**
- Crear usuario administrador manualmente en MySQL

---

## Script de Detencion

Crear `C:\mesa_servicios_husrt\detener.bat`:

```batch
@echo off
echo Deteniendo Mesa de Servicios HUSRT...

REM Detener proceso en puerto 3000
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do taskkill /F /PID %%a 2>nul

REM Detener proceso en puerto 4200
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :4200 ^| findstr LISTENING') do taskkill /F /PID %%a 2>nul

echo Sistema detenido.
pause
```

---

## Comandos Utiles

### Verificar Puertos en Uso

```cmd
netstat -ano | findstr :3000
netstat -ano | findstr :4200
netstat -ano | findstr :3306
```

### Detener Proceso por Puerto

```cmd
REM Obtener PID del puerto
netstat -ano | findstr :3000

REM Matar proceso (reemplazar PID)
taskkill /F /PID [PID]
```

### Verificar Servicios

```cmd
REM Node.js instalado
node --version

REM MySQL corriendo
net start | findstr MySQL

REM Angular CLI
ng version
```

### Reiniciar MySQL

```cmd
net stop MySQL80
net start MySQL80
```

---

## Solucion de Problemas

### Error: Puerto en Uso

```cmd
REM Encontrar proceso
netstat -ano | findstr :3000

REM Detener proceso
taskkill /F /PID [PID]
```

### Error: No se Puede Conectar a MySQL

1. Verificar MySQL corriendo:
```cmd
net start | findstr MySQL
```

2. Iniciar MySQL:
```cmd
net start MySQL80
```

3. Verificar password en `.env`

### Error: Cannot Find Module

```cmd
cd backend
rmdir /s /q node_modules
del package-lock.json
npm install
```

### Error: ng No es Reconocido

```cmd
npm install -g @angular/cli@20
```

### No se Puede Acceder desde Otra PC

1. Verificar firewall habilitado
2. Verificar misma red (ping IP)
3. Verificar antivirus no bloquea puertos

---

## Configuracion de Inicio Automatico

### Crear Servicio de Windows con NSSM

1. Descargar NSSM desde: https://nssm.cc/download
2. Extraer nssm.exe a `C:\nssm`

**Instalar Backend como Servicio:**
```cmd
cd C:\nssm
nssm install MesaServiciosBackend "C:\Program Files\nodejs\node.exe" "C:\mesa_servicios_husrt\backend\src\server.js"
nssm set MesaServiciosBackend AppDirectory "C:\mesa_servicios_husrt\backend"
nssm start MesaServiciosBackend
```

**Instalar Frontend como Servicio:**
```cmd
cd C:\nssm
nssm install MesaServiciosFrontend "C:\Program Files\nodejs\node.exe" "C:\Users\[USUARIO]\AppData\Roaming\npm\node_modules\@angular\cli\bin\ng.js" "serve --host 0.0.0.0"
nssm set MesaServiciosFrontend AppDirectory "C:\mesa_servicios_husrt\frontend"
nssm start MesaServiciosFrontend
```

---

## Backup de Base de Datos

### Crear Backup

```cmd
cd C:\Program Files\MySQL\MySQL Server 8.0\bin
mysqldump -u root -p mesa_servicios_husrt > C:\backups\backup_%date:~-4,4%%date:~-10,2%%date:~-7,2%.sql
```

### Restaurar Backup

```cmd
cd C:\Program Files\MySQL\MySQL Server 8.0\bin
mysql -u root -p mesa_servicios_husrt < C:\backups\backup_20250131.sql
```

---

## Notas de Produccion

### Para Despliegue en Produccion

1. Cambiar `NODE_ENV=production` en `.env`
2. Generar build del frontend:
```cmd
cd C:\mesa_servicios_husrt\frontend
ng build --configuration production
```

3. Servir frontend con IIS o servidor web
4. Configurar SSL/HTTPS
5. Cambiar passwords por defecto
6. Restringir acceso a MySQL (solo localhost)

---

## Estructura de Directorios Windows

```
C:\mesa_servicios_husrt\
├── backend\
│   ├── src\
│   ├── uploads\
│   ├── node_modules\
│   ├── package.json
│   └── .env
├── frontend\
│   ├── src\
│   ├── node_modules\
│   ├── package.json
│   └── angular.json
├── database\
│   ├── schema_only.sql
│   └── mesa_servicios_backup_completo.sql
├── iniciar.bat
└── detener.bat
```

---

## Resumen de Instalacion

1. Instalar Node.js 20.x LTS
2. Instalar MySQL 8.0+
3. Instalar Angular CLI
4. Extraer proyecto en `C:\mesa_servicios_husrt`
5. Crear base de datos e importar SQL
6. Configurar backend (.env)
7. Instalar dependencias (npm install)
8. Configurar firewall
9. Ejecutar `iniciar.bat`
10. Acceder a http://localhost:4200

---

## Soporte

Para problemas:
1. Revisar logs en ventanas CMD
2. Verificar servicios corriendo
3. Revisar firewall y antivirus
4. Consultar documentacion completa en otros archivos MD

---

## Diferencias con Linux

- Usar `\` en lugar de `/` para rutas
- Usar `cmd` o PowerShell en lugar de bash
- Usar `netstat` en lugar de `lsof`
- Usar `taskkill` en lugar de `kill`
- MySQL como servicio de Windows
- Firewall de Windows en lugar de firewalld/ufw

---

