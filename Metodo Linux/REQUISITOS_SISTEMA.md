# Requisitos del Sistema - Mesa de Servicios HUSRT

## Tabla de Contenidos

1. [Requisitos de Hardware](#requisitos-de-hardware)
2. [Requisitos de Software](#requisitos-de-software)
3. [Requisitos de Red](#requisitos-de-red)
4. [Dependencias del Sistema](#dependencias-del-sistema)
5. [Dependencias del Proyecto](#dependencias-del-proyecto)
6. [Compatibilidad](#compatibilidad)

---

## Requisitos de Hardware

### Entorno de Desarrollo

**Minimos:**
- CPU: 2 cores (2.0 GHz o superior)
- RAM: 4 GB
- Disco: 10 GB libres
- Tipo de disco: HDD

**Recomendados:**
- CPU: 4 cores (2.5 GHz o superior)
- RAM: 8 GB
- Disco: 20 GB libres
- Tipo de disco: SSD

### Entorno de Produccion

**Minimos:**
- CPU: 4 cores (2.5 GHz o superior)
- RAM: 8 GB
- Disco: 50 GB libres
- Tipo de disco: SSD
- Red: 100 Mbps

**Recomendados:**
- CPU: 8 cores (3.0 GHz o superior)
- RAM: 16 GB
- Disco: 100 GB libres
- Tipo de disco: SSD NVMe
- Red: 1 Gbps

### Consideraciones de Escala

**Para menos de 50 usuarios simultaneos:**
- 4 cores CPU
- 8 GB RAM
- 50 GB disco SSD

**Para 50-200 usuarios simultaneos:**
- 8 cores CPU
- 16 GB RAM
- 100 GB disco SSD

**Para mas de 200 usuarios simultaneos:**
- 16+ cores CPU
- 32 GB RAM
- 200 GB disco SSD NVMe
- Considerar configuracion de alta disponibilidad

---

## Requisitos de Software

### Sistema Operativo

**Sistemas Soportados:**

- Ubuntu Server 20.04 LTS o superior
- Ubuntu Desktop 20.04 LTS o superior
- Debian 11 (Bullseye) o superior
- Fedora Workstation/Server 38 o superior
- openSUSE Leap 15.4 o superior
- openSUSE Tumbleweed
- Red Hat Enterprise Linux (RHEL) 8 o superior
- CentOS Stream 8 o superior

**Arquitecturas Soportadas:**
- x86_64 (AMD64)
- ARM64 (solo para desarrollo)

**NO Soportado:**
- Windows (nativamente)
- macOS (nativamente)
- Sistemas de 32 bits

### Node.js

**Version requerida:** 20.x LTS

**Instalacion:**
```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Fedora/RHEL/CentOS
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
sudo dnf install -y nodejs

# openSUSE
sudo zypper install -y nodejs20 npm20
```

**Verificacion:**
```bash
node --version  # Debe mostrar v20.x.x
npm --version   # Debe mostrar 10.x.x o superior
```

### MySQL

**Version requerida:** 8.0 o superior

**Instalacion:**
```bash
# Ubuntu/Debian
sudo apt-get install -y mysql-server

# Fedora/RHEL/CentOS
sudo dnf install -y mysql-server

# openSUSE
sudo zypper install -y mysql mysql-server
```

**Configuracion minima:**
```ini
[mysqld]
max_connections = 200
innodb_buffer_pool_size = 1G
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci
```

**Verificacion:**
```bash
mysql --version  # Debe mostrar 8.0.x o superior
```

### Angular CLI

**Version requerida:** 20.x

**Instalacion:**
```bash
sudo npm install -g @angular/cli@20
```

**Verificacion:**
```bash
ng version
```

---

## Requisitos de Red

### Puertos Utilizados

| Puerto | Servicio | Protocolo | Descripcion |
|--------|----------|-----------|-------------|
| 3000   | Backend  | TCP       | API REST del backend |
| 4200   | Frontend | TCP       | Servidor de desarrollo Angular |
| 3306   | MySQL    | TCP       | Servidor de base de datos |

### Conectividad

**Internet:**
- Requerido durante la instalacion para descargar dependencias
- Opcional en produccion (si las dependencias ya estan instaladas)

**Red Local (LAN):**
- Ancho de banda minimo: 10 Mbps
- Ancho de banda recomendado: 100 Mbps
- Latencia maxima: 50 ms

**Acceso Remoto:**
- VPN recomendada para acceso desde fuera de la red local
- SSL/TLS requerido para produccion en internet

### Firewall

**Reglas necesarias:**
```bash
# Permitir entrada en puerto 3000 (Backend)
sudo firewall-cmd --permanent --add-port=3000/tcp

# Permitir entrada en puerto 4200 (Frontend)
sudo firewall-cmd --permanent --add-port=4200/tcp

# Recargar firewall
sudo firewall-cmd --reload
```

---

## Dependencias del Sistema

### Paquetes del Sistema Operativo

**Ubuntu/Debian:**
```bash
sudo apt-get install -y \
    git \
    curl \
    wget \
    build-essential \
    libssl-dev \
    python3 \
    python3-pip
```

**Fedora/RHEL/CentOS:**
```bash
sudo dnf install -y \
    git \
    curl \
    wget \
    gcc \
    gcc-c++ \
    make \
    openssl-devel \
    python3 \
    python3-pip
```

**openSUSE:**
```bash
sudo zypper install -y \
    git \
    curl \
    wget \
    gcc \
    gcc-c++ \
    make \
    libopenssl-devel \
    python3 \
    python3-pip
```

### Herramientas Adicionales (Opcionales)

```bash
# Herramientas de monitoreo
htop
iotop
nethogs

# Herramientas de red
net-tools
netstat
nmap

# Editor de texto
nano
vim
```

---

## Dependencias del Proyecto

### Backend (Node.js)

Las dependencias principales incluidas en `backend/package.json`:

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "mysql2": "^3.6.5",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "dotenv": "^16.3.1",
    "cors": "^2.8.5",
    "multer": "^1.4.5-lts.1",
    "express-validator": "^7.0.1"
  }
}
```

**Instalacion:**
```bash
cd backend
npm install
```

**Tamano aproximado:** 150 MB (node_modules)

### Frontend (Angular)

Las dependencias principales incluidas en `frontend/package.json`:

```json
{
  "dependencies": {
    "@angular/animations": "^20.3.0",
    "@angular/common": "^20.3.0",
    "@angular/compiler": "^20.3.0",
    "@angular/core": "^20.3.0",
    "@angular/forms": "^20.3.0",
    "@angular/platform-browser": "^20.3.0",
    "@angular/router": "^20.3.0",
    "rxjs": "^7.8.1",
    "tslib": "^2.3.0",
    "zone.js": "~0.15.0"
  }
}
```

**Instalacion:**
```bash
cd frontend
npm install
```

**Tamano aproximado:** 500 MB (node_modules)

---

## Compatibilidad

### Navegadores Web Soportados

**Escritorio:**
- Google Chrome 100+ (Recomendado)
- Mozilla Firefox 100+
- Microsoft Edge 100+
- Safari 15+ (macOS)

**Movil:**
- Chrome Mobile 100+
- Safari Mobile 15+
- Firefox Mobile 100+

**NO Soportado:**
- Internet Explorer (todas las versiones)
- Navegadores obsoletos

### Resoluciones de Pantalla

**Minimas:**
- Desktop: 1280x720
- Tablet: 768x1024
- Movil: 360x640

**Recomendadas:**
- Desktop: 1920x1080 o superior
- Tablet: 1024x768 o superior
- Movil: 720x1280 o superior

### Compatibilidad con Bases de Datos

**Base de datos principal:**
- MySQL 8.0+

**Alternativas compatibles:**
- MariaDB 10.5+ (con ajustes menores)
- Percona Server 8.0+

**NO Compatible:**
- MySQL 5.7 o anterior
- PostgreSQL
- SQLite
- MongoDB

---

## Estimaciones de Recursos

### Uso de CPU

**En reposo:**
- Backend: 1-5%
- Frontend (desarrollo): 5-10%

**Con carga normal (50 usuarios):**
- Backend: 10-30%
- Frontend (desarrollo): 15-25%

**Con carga alta (200 usuarios):**
- Backend: 40-70%
- Frontend (desarrollo): 30-50%

### Uso de RAM

**En reposo:**
- Backend: 200-300 MB
- Frontend (desarrollo): 500-800 MB
- MySQL: 400-600 MB

**Con carga normal:**
- Backend: 500-800 MB
- Frontend (desarrollo): 1-1.5 GB
- MySQL: 1-2 GB

**Con carga alta:**
- Backend: 1-2 GB
- Frontend (desarrollo): 2-3 GB
- MySQL: 2-4 GB

### Uso de Disco

**Instalacion base:**
- Backend: 150 MB
- Frontend: 500 MB
- Base de datos (esquema): 10 MB
- Total aproximado: 1 GB

**Con uso continuo (datos):**
- Archivos adjuntos: Variable (depende del uso)
- Logs: 100-500 MB por mes
- Base de datos: 50-200 MB por mes

**Recomendacion:** Planear 50 GB para el primer año de operacion

---

## Verificacion de Requisitos

### Script de Verificacion

Puede usar este script para verificar los requisitos:

```bash
#!/bin/bash

echo "Verificando requisitos del sistema..."

# Verificar Node.js
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "Node.js: $NODE_VERSION - OK"
else
    echo "Node.js: NO INSTALADO - FALTA"
fi

# Verificar npm
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo "npm: $NPM_VERSION - OK"
else
    echo "npm: NO INSTALADO - FALTA"
fi

# Verificar MySQL
if command -v mysql &> /dev/null; then
    MYSQL_VERSION=$(mysql --version)
    echo "MySQL: $MYSQL_VERSION - OK"
else
    echo "MySQL: NO INSTALADO - FALTA"
fi

# Verificar Angular CLI
if command -v ng &> /dev/null; then
    NG_VERSION=$(ng version | head -1)
    echo "Angular CLI: $NG_VERSION - OK"
else
    echo "Angular CLI: NO INSTALADO - FALTA"
fi

# Verificar espacio en disco
DISK_SPACE=$(df -h . | awk 'NR==2 {print $4}')
echo "Espacio disponible: $DISK_SPACE"

# Verificar RAM
TOTAL_RAM=$(free -h | awk 'NR==2 {print $2}')
echo "RAM total: $TOTAL_RAM"

# Verificar CPU
CPU_CORES=$(nproc)
echo "Nucleos CPU: $CPU_CORES"

echo "Verificacion completada."
```

Guardar como `verificar_requisitos.sh` y ejecutar:
```bash
chmod +x verificar_requisitos.sh
./verificar_requisitos.sh
```

---

## Notas Adicionales

1. **Entorno de Produccion**: Se recomienda usar un servidor dedicado o VPS con recursos garantizados.

2. **Alta Disponibilidad**: Para entornos criticos, considere implementar:
   - Balanceo de carga
   - Replicacion de base de datos
   - Redundancia de servidores

3. **Seguridad**: Mantenga el sistema operativo y todas las dependencias actualizadas.

4. **Monitoreo**: Configure herramientas de monitoreo para supervisar el rendimiento y detectar problemas.

5. **Backups**: Implemente una estrategia de respaldo automatico de la base de datos y archivos.

---

## Referencias

- Node.js: https://nodejs.org/
- MySQL: https://www.mysql.com/
- Angular: https://angular.io/
- Express.js: https://expressjs.com/
