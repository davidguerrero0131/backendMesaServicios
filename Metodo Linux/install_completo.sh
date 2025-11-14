#!/bin/bash

# Script de Instalacion Completa - Mesa de Servicios HUSRT
# Este script instala todas las dependencias y configura el sistema

set -e  # Detener en caso de error

echo "============================================================"
echo "INSTALACION MESA DE SERVICIOS HUSRT"
echo "============================================================"
echo ""

# Colores para mensajes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # Sin color

# Funcion para mostrar mensajes
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[OK]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[ADVERTENCIA]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Verificar si el script se ejecuta como root
if [[ $EUID -eq 0 ]]; then
   print_error "Este script NO debe ejecutarse como root"
   print_info "Ejecute: ./install_completo.sh"
   exit 1
fi

# Verificar sistema operativo
print_info "Detectando sistema operativo..."
if [[ -f /etc/os-release ]]; then
    . /etc/os-release
    OS=$ID
    VERSION=$VERSION_ID
    print_success "Sistema detectado: $PRETTY_NAME"
else
    print_error "No se pudo detectar el sistema operativo"
    exit 1
fi

# Directorio de instalacion
INSTALL_DIR=$(pwd)
print_info "Directorio de instalacion: $INSTALL_DIR"

# ============================================================
# 1. INSTALAR DEPENDENCIAS DEL SISTEMA
# ============================================================
echo ""
print_info "Paso 1: Instalando dependencias del sistema..."

case $OS in
    "ubuntu"|"debian")
        print_info "Actualizando repositorios..."
        sudo apt-get update

        print_info "Instalando Node.js y npm..."
        if ! command -v node &> /dev/null; then
            curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
            sudo apt-get install -y nodejs
        else
            print_success "Node.js ya instalado: $(node --version)"
        fi

        print_info "Instalando MySQL Server..."
        if ! command -v mysql &> /dev/null; then
            sudo apt-get install -y mysql-server
        else
            print_success "MySQL ya instalado: $(mysql --version)"
        fi

        print_info "Instalando herramientas adicionales..."
        sudo apt-get install -y git curl wget
        ;;

    "fedora"|"rhel"|"centos")
        print_info "Actualizando sistema..."
        sudo dnf update -y

        print_info "Instalando Node.js y npm..."
        if ! command -v node &> /dev/null; then
            curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
            sudo dnf install -y nodejs
        else
            print_success "Node.js ya instalado: $(node --version)"
        fi

        print_info "Instalando MySQL Server..."
        if ! command -v mysql &> /dev/null; then
            sudo dnf install -y mysql-server
            sudo systemctl enable mysqld
            sudo systemctl start mysqld
        else
            print_success "MySQL ya instalado: $(mysql --version)"
        fi

        print_info "Instalando herramientas adicionales..."
        sudo dnf install -y git curl wget
        ;;

    "opensuse"|"opensuse-leap"|"opensuse-tumbleweed")
        print_info "Actualizando sistema..."
        sudo zypper refresh

        print_info "Instalando Node.js y npm..."
        if ! command -v node &> /dev/null; then
            sudo zypper install -y nodejs20 npm20
        else
            print_success "Node.js ya instalado: $(node --version)"
        fi

        print_info "Instalando MySQL Server..."
        if ! command -v mysql &> /dev/null; then
            sudo zypper install -y mysql mysql-server
            sudo systemctl enable mysql
            sudo systemctl start mysql
        else
            print_success "MySQL ya instalado: $(mysql --version)"
        fi

        print_info "Instalando herramientas adicionales..."
        sudo zypper install -y git curl wget
        ;;

    *)
        print_error "Sistema operativo no soportado: $OS"
        print_info "Sistemas soportados: Ubuntu, Debian, Fedora, RHEL, CentOS, openSUSE"
        exit 1
        ;;
esac

print_success "Dependencias del sistema instaladas"

# ============================================================
# 2. INSTALAR ANGULAR CLI
# ============================================================
echo ""
print_info "Paso 2: Instalando Angular CLI..."

if ! command -v ng &> /dev/null; then
    sudo npm install -g @angular/cli@20
    print_success "Angular CLI instalado: $(ng version | head -1)"
else
    print_success "Angular CLI ya instalado: $(ng version | head -1)"
fi

# ============================================================
# 3. INSTALAR DEPENDENCIAS DEL BACKEND
# ============================================================
echo ""
print_info "Paso 3: Instalando dependencias del backend..."

cd "$INSTALL_DIR/backend"
if [[ -f package.json ]]; then
    npm install
    print_success "Dependencias del backend instaladas"
else
    print_error "No se encontro package.json en backend/"
    exit 1
fi

# ============================================================
# 4. INSTALAR DEPENDENCIAS DEL FRONTEND
# ============================================================
echo ""
print_info "Paso 4: Instalando dependencias del frontend..."

cd "$INSTALL_DIR/frontend"
if [[ -f package.json ]]; then
    npm install
    print_success "Dependencias del frontend instaladas"
else
    print_error "No se encontro package.json en frontend/"
    exit 1
fi

# ============================================================
# 5. CONFIGURAR BASE DE DATOS
# ============================================================
echo ""
print_info "Paso 5: Configurando base de datos MySQL..."

cd "$INSTALL_DIR"

# Solicitar credenciales de MySQL
echo ""
print_warning "Se requieren credenciales de MySQL"
read -p "Usuario root de MySQL [root]: " MYSQL_USER
MYSQL_USER=${MYSQL_USER:-root}

read -sp "Contrasena de MySQL: " MYSQL_PASSWORD
echo ""

# Verificar conexion
if mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "SELECT 1" &> /dev/null; then
    print_success "Conexion a MySQL exitosa"
else
    print_error "No se pudo conectar a MySQL. Verifique las credenciales"
    exit 1
fi

# Crear base de datos
print_info "Creando base de datos mesa_servicios_husrt..."
mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "CREATE DATABASE IF NOT EXISTS mesa_servicios_husrt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
print_success "Base de datos creada"

# Preguntar que SQL cargar
echo ""
print_info "Seleccione el archivo SQL a importar:"
echo "1) Esquema vacio (sin datos de prueba)"
echo "2) Base de datos completa con datos de prueba"
read -p "Opcion [1]: " SQL_OPTION
SQL_OPTION=${SQL_OPTION:-1}

if [[ $SQL_OPTION == "1" ]]; then
    SQL_FILE="database/schema_only.sql"
    print_info "Importando esquema vacio..."
elif [[ $SQL_OPTION == "2" ]]; then
    SQL_FILE="database/mesa_servicios_backup_completo.sql"
    print_info "Importando base de datos con datos de prueba..."
else
    print_error "Opcion invalida"
    exit 1
fi

if [[ -f "$SQL_FILE" ]]; then
    mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" mesa_servicios_husrt < "$SQL_FILE"
    print_success "Base de datos importada correctamente"
else
    print_error "No se encontro el archivo: $SQL_FILE"
    exit 1
fi

# ============================================================
# 6. CONFIGURAR ARCHIVO .env DEL BACKEND
# ============================================================
echo ""
print_info "Paso 6: Configurando archivo .env del backend..."

cd "$INSTALL_DIR/backend"

# Generar JWT secret aleatorio
JWT_SECRET=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-50)

# Obtener IP local
IP_LOCAL=$(hostname -I | awk '{print $1}')

# Crear archivo .env
cat > .env << EOF
# Configuracion del servidor
PORT=3000
NODE_ENV=production

# Configuracion de la base de datos
DB_HOST=localhost
DB_PORT=3306
DB_USER=$MYSQL_USER
DB_PASSWORD="$MYSQL_PASSWORD"
DB_NAME=mesa_servicios_husrt

# Configuracion de JWT
JWT_SECRET=$JWT_SECRET
JWT_EXPIRES_IN=24h

# Configuracion de archivos
UPLOAD_DIR=uploads
MAX_FILE_SIZE=10485760

# Frontend URL (para CORS)
FRONTEND_URL=http://localhost:4200,http://$IP_LOCAL:4200
EOF

print_success "Archivo .env del backend creado"
print_info "JWT_SECRET generado automaticamente"

# Crear directorio de uploads
mkdir -p uploads
print_success "Directorio de uploads creado"

# ============================================================
# 7. VERIFICAR PUERTOS DISPONIBLES
# ============================================================
echo ""
print_info "Paso 7: Verificando puertos disponibles..."

check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1 || ss -ltn | grep -q ":$port " 2>/dev/null; then
        return 1
    else
        return 0
    fi
}

if check_port 3000; then
    print_success "Puerto 3000 (Backend) disponible"
else
    print_warning "Puerto 3000 ya esta en uso"
fi

if check_port 4200; then
    print_success "Puerto 4200 (Frontend) disponible"
else
    print_warning "Puerto 4200 ya esta en uso"
fi

if check_port 3306; then
    print_success "Puerto 3306 (MySQL) disponible"
else
    print_success "Puerto 3306 (MySQL) en uso por el servidor MySQL"
fi

# ============================================================
# 8. CONFIGURAR FIREWALL (OPCIONAL)
# ============================================================
echo ""
read -p "Desea configurar el firewall para permitir acceso a los puertos? [S/n]: " CONFIGURE_FIREWALL
CONFIGURE_FIREWALL=${CONFIGURE_FIREWALL:-S}

if [[ $CONFIGURE_FIREWALL =~ ^[Ss]$ ]]; then
    print_info "Configurando firewall..."

    if command -v firewall-cmd &> /dev/null; then
        # Firewalld (Fedora, RHEL, CentOS, openSUSE)
        sudo firewall-cmd --permanent --add-port=3000/tcp
        sudo firewall-cmd --permanent --add-port=4200/tcp
        sudo firewall-cmd --reload
        print_success "Firewall configurado (firewalld)"

    elif command -v ufw &> /dev/null; then
        # UFW (Ubuntu, Debian)
        sudo ufw allow 3000/tcp
        sudo ufw allow 4200/tcp
        print_success "Firewall configurado (ufw)"

    else
        print_warning "No se detecto firewall. Configure manualmente si es necesario"
    fi
fi

# ============================================================
# 9. RESUMEN DE INSTALACION
# ============================================================
echo ""
echo "============================================================"
echo "INSTALACION COMPLETADA"
echo "============================================================"
echo ""
print_success "El sistema ha sido instalado correctamente"
echo ""
print_info "INFORMACION DEL SISTEMA:"
echo "  - Directorio: $INSTALL_DIR"
echo "  - Base de datos: mesa_servicios_husrt"
echo "  - Backend: http://localhost:3000"
echo "  - Frontend: http://localhost:4200"
echo ""
print_info "ACCESO EN RED LOCAL:"
echo "  - Backend: http://$IP_LOCAL:3000"
echo "  - Frontend: http://$IP_LOCAL:4200"
echo ""
print_info "CREDENCIALES:"
if [[ $SQL_OPTION == "2" ]]; then
    echo "  - Admin: admin / HusrtAdmin2025!"
    echo "  - Usuarios de prueba: Husrt2025!"
    echo "  - Ver archivo: CREDENCIALES_PRUEBA.md"
else
    echo "  - No hay usuarios creados (esquema vacio)"
    echo "  - Cree el usuario admin manualmente"
fi
echo ""
print_info "PARA INICIAR EL SISTEMA:"
echo "  ./iniciar_red.sh"
echo ""
print_info "PARA DETENER EL SISTEMA:"
echo "  ./detener_servidores.sh"
echo ""
print_info "LOGS Y DOCUMENTACION:"
echo "  - INSTALACION_SERVIDOR.md - Guia de instalacion"
echo "  - REQUISITOS_SISTEMA.md - Requisitos del sistema"
echo "  - CONFIGURACION_PUERTOS.md - Configuracion de puertos"
echo ""
print_success "Instalacion finalizada exitosamente"
echo ""
