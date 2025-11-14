# Guia de Instalacion en Servidor - Mesa de Servicios HUSRT

## Tabla de Contenidos

1. [Requisitos del Sistema](#requisitos-del-sistema)
2. [Metodo 1: Instalacion Automatica](#metodo-1-instalacion-automatica)
3. [Metodo 2: Instalacion Manual](#metodo-2-instalacion-manual)
4. [Configuracion Post-Instalacion](#configuracion-post-instalacion)
5. [Configuracion de Firewall](#configuracion-de-firewall)
6. [Configuracion de Red](#configuracion-de-red)
7. [Solucion de Problemas](#solucion-de-problemas)

---

## Requisitos del Sistema

### Requisitos Minimos

- **Sistema Operativo**: Linux (Ubuntu 20.04+, Debian 11+, Fedora 38+, openSUSE Leap 15.4+, RHEL 8+, CentOS 8+)
- **CPU**: 2 cores
- **RAM**: 4 GB
- **Disco**: 10 GB libres
- **Red**: Conexion a internet para instalacion

### Requisitos Recomendados

- **Sistema Operativo**: Ubuntu 22.04 LTS / Fedora 40 / openSUSE Leap 15.6
- **CPU**: 4 cores
- **RAM**: 8 GB
- **Disco**: 20 GB libres (SSD recomendado)
- **Red**: Conexion a internet de banda ancha

### Software Requerido

El script de instalacion instalara automaticamente:

- Node.js 20.x LTS
- npm (incluido con Node.js)
- MySQL 8.0+
- Angular CLI 20.x
- Git, curl, wget

---

## Metodo 1: Instalacion Automatica

Este metodo utiliza el script de instalacion automatizado que configura todo el sistema.

### Paso 1: Obtener el Codigo

```bash
# Clonar el repositorio o transferir los archivos al servidor
cd /opt
git clone [URL_REPOSITORIO] mesa_servicios_husrt

# O si transfiere archivos manualmente
scp -r mesa_servicios_husrt/ usuario@servidor:/opt/
```

### Paso 2: Ejecutar el Script de Instalacion

```bash
cd /opt/mesa_servicios_husrt
chmod +x install_completo.sh
./install_completo.sh
```

### Paso 3: Seguir las Instrucciones

El script solicitara:

1. **Credenciales de MySQL**: Usuario y contrasena de root de MySQL
2. **Tipo de base de datos**:
   - Opcion 1: Esquema vacio (sin datos de prueba)
   - Opcion 2: Base de datos completa con datos de prueba
3. **Configuracion de firewall**: Permitir acceso a los puertos

### Paso 4: Verificar la Instalacion

Al finalizar, el script mostrara:
- URL de acceso local
- URL de acceso en red
- Credenciales de acceso (si se importaron datos de prueba)

---

## Metodo 2: Instalacion Manual

### Paso 1: Instalar Node.js

**Ubuntu/Debian:**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**Fedora/RHEL/CentOS:**
```bash
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
sudo dnf install -y nodejs
```

**openSUSE:**
```bash
sudo zypper install -y nodejs20 npm20
```

Verificar instalacion:
```bash
node --version  # Debe mostrar v20.x.x
npm --version   # Debe mostrar 10.x.x o superior
```

### Paso 2: Instalar MySQL

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install -y mysql-server
sudo systemctl enable mysql
sudo systemctl start mysql
```

**Fedora/RHEL/CentOS:**
```bash
sudo dnf install -y mysql-server
sudo systemctl enable mysqld
sudo systemctl start mysqld
```

**openSUSE:**
```bash
sudo zypper install -y mysql mysql-server
sudo systemctl enable mysql
sudo systemctl start mysql
```

Configurar MySQL:
```bash
sudo mysql_secure_installation
```

### Paso 3: Instalar Angular CLI

```bash
sudo npm install -g @angular/cli@20
ng version  # Verificar instalacion
```

### Paso 4: Configurar la Base de Datos

```bash
# Conectar a MySQL
mysql -u root -p

# Crear base de datos
CREATE DATABASE mesa_servicios_husrt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;

# Importar esquema (elegir uno)
# Opcion 1: Solo esquema
mysql -u root -p mesa_servicios_husrt < database/schema_only.sql

# Opcion 2: Con datos de prueba
mysql -u root -p mesa_servicios_husrt < database/mesa_servicios_backup_completo.sql
```

### Paso 5: Configurar el Backend

```bash
cd /opt/mesa_servicios_husrt/backend

# Instalar dependencias
npm install

# Crear archivo .env
nano .env
```

Contenido del archivo `.env`:
```env
# Configuracion del servidor
PORT=3000
NODE_ENV=production

# Configuracion de la base de datos
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password_mysql
DB_NAME=mesa_servicios_husrt

# Configuracion de JWT
JWT_SECRET=genera_una_clave_secreta_aleatoria_aqui
JWT_EXPIRES_IN=24h

# Configuracion de archivos
UPLOAD_DIR=uploads
MAX_FILE_SIZE=10485760

# Frontend URL (para CORS)
FRONTEND_URL=http://localhost:4200,http://IP_DEL_SERVIDOR:4200
```

Generar JWT_SECRET seguro:
```bash
openssl rand -base64 32
```

Crear directorio de uploads:
```bash
mkdir -p uploads
chmod 755 uploads
```

### Paso 6: Configurar el Frontend

```bash
cd /opt/mesa_servicios_husrt/frontend

# Instalar dependencias
npm install
```

### Paso 7: Verificar Puertos

```bash
# Verificar que los puertos esten disponibles
sudo lsof -i :3000  # Backend
sudo lsof -i :4200  # Frontend
sudo lsof -i :3306  # MySQL

# Si algun puerto esta en uso, detener el proceso o cambiar el puerto
```

---

## Configuracion Post-Instalacion

### Iniciar el Sistema

```bash
cd /opt/mesa_servicios_husrt
./iniciar_red.sh
```

### Verificar que los Servicios Esten Corriendo

```bash
# Verificar backend
curl http://localhost:3000/api/health

# Verificar frontend
curl http://localhost:4200
```

### Detener el Sistema

```bash
cd /opt/mesa_servicios_husrt
./detener_servidores.sh
```

### Acceder al Sistema

**Desde el servidor:**
- Frontend: http://localhost:4200
- Backend: http://localhost:3000

**Desde otra computadora en la red:**
- Frontend: http://IP_DEL_SERVIDOR:4200
- Backend: http://IP_DEL_SERVIDOR:3000

---

## Configuracion de Firewall

### Firewalld (Fedora, RHEL, CentOS, openSUSE)

```bash
# Abrir puertos
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --permanent --add-port=4200/tcp
sudo firewall-cmd --reload

# Verificar
sudo firewall-cmd --list-ports
```

### UFW (Ubuntu, Debian)

```bash
# Abrir puertos
sudo ufw allow 3000/tcp
sudo ufw allow 4200/tcp

# Verificar
sudo ufw status
```

### IPTables (Manual)

```bash
# Abrir puertos
sudo iptables -A INPUT -p tcp --dport 3000 -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 4200 -j ACCEPT

# Guardar reglas
sudo iptables-save > /etc/iptables/rules.v4
```

---

## Configuracion de Red

### Obtener IP del Servidor

```bash
# IP local
hostname -I

# IP publica (si esta en internet)
curl ifconfig.me
```

### Configurar Acceso desde Otras Computadoras

1. Asegurese de que el firewall permita los puertos 3000 y 4200
2. Verifique que las computadoras esten en la misma red (LAN)
3. Actualice la variable `FRONTEND_URL` en el archivo `.env` del backend
4. Reinicie el sistema

### Configurar DNS (Opcional)

Si desea usar un nombre de dominio:

1. Registre un dominio o configure DNS local
2. Apunte el dominio a la IP del servidor
3. Actualice la configuracion en `.env`

---

## Solucion de Problemas

### El Backend No Inicia

**Error: Cannot connect to database**
```bash
# Verificar que MySQL este corriendo
sudo systemctl status mysql

# Verificar credenciales en .env
cat backend/.env

# Probar conexion manualmente
mysql -u root -p mesa_servicios_husrt
```

**Error: Port 3000 already in use**
```bash
# Encontrar proceso que usa el puerto
sudo lsof -i :3000

# Detener el proceso
sudo kill -9 [PID]

# O cambiar el puerto en backend/.env
```

### El Frontend No Inicia

**Error: Port 4200 is already in use**
```bash
# Encontrar proceso
sudo lsof -i :4200

# Detener el proceso
sudo kill -9 [PID]
```

**Error: Cannot find module '@angular/...'**
```bash
# Reinstalar dependencias
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### No se Puede Acceder desde Otra Computadora

1. Verificar firewall:
```bash
sudo firewall-cmd --list-ports  # Fedora/openSUSE
sudo ufw status                  # Ubuntu/Debian
```

2. Verificar que el servidor escuche en todas las interfaces:
```bash
sudo netstat -tulpn | grep -E '3000|4200'
```

3. Verificar conectividad:
```bash
# Desde otra computadora
ping IP_DEL_SERVIDOR
telnet IP_DEL_SERVIDOR 3000
telnet IP_DEL_SERVIDOR 4200
```

### Error de Permisos en Directorio uploads/

```bash
cd /opt/mesa_servicios_husrt/backend
sudo chown -R $USER:$USER uploads
chmod -R 755 uploads
```

### MySQL Denying Access

```bash
# Recrear usuario de MySQL
mysql -u root -p

# En MySQL:
CREATE USER 'mesa_user'@'localhost' IDENTIFIED BY 'password_seguro';
GRANT ALL PRIVILEGES ON mesa_servicios_husrt.* TO 'mesa_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# Actualizar .env con las nuevas credenciales
```

### Logs del Sistema

Los logs se muestran en la consola donde se ejecuto `iniciar_red.sh`. Para mantener logs persistentes:

```bash
# Backend
cd backend
npm start > ../logs/backend.log 2>&1 &

# Frontend
cd frontend
ng serve --host 0.0.0.0 > ../logs/frontend.log 2>&1 &
```

---

## Comandos Utiles

### Verificar Estado de Servicios

```bash
# MySQL
sudo systemctl status mysql

# Procesos de Node
ps aux | grep node

# Puertos en uso
sudo netstat -tulpn | grep LISTEN
```

### Reiniciar Servicios

```bash
# Reiniciar MySQL
sudo systemctl restart mysql

# Reiniciar sistema completo
./detener_servidores.sh
./iniciar_red.sh
```

### Backup de Base de Datos

```bash
# Crear backup
mysqldump -u root -p mesa_servicios_husrt > backup_$(date +%Y%m%d_%H%M%S).sql

# Restaurar backup
mysql -u root -p mesa_servicios_husrt < backup_20250131_120000.sql
```

---

## Notas Importantes

1. **Seguridad**: Cambie las credenciales por defecto inmediatamente
2. **Firewall**: Solo abra los puertos necesarios
3. **Backups**: Configure backups automaticos de la base de datos
4. **Actualizaciones**: Mantenga el sistema y dependencias actualizadas
5. **Logs**: Revise los logs regularmente para detectar problemas
6. **Monitoreo**: Configure monitoreo de recursos del servidor

---

## Soporte

Para mas informacion:
- Ver archivo `REQUISITOS_SISTEMA.md` para requisitos detallados
- Ver archivo `CONFIGURACION_PUERTOS.md` para configuracion de red
- Ver archivo `CREDENCIALES_PRUEBA.md` para credenciales de prueba
