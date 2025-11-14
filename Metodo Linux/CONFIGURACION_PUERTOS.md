# Configuracion de Puertos y Red - Mesa de Servicios HUSRT

## Tabla de Contenidos

1. [Puertos Utilizados](#puertos-utilizados)
2. [Configuracion de Firewall](#configuracion-de-firewall)
3. [Configuracion de Red Local](#configuracion-de-red-local)
4. [Configuracion de Red Externa](#configuracion-de-red-externa)
5. [Configuracion de Proxy Inverso](#configuracion-de-proxy-inverso)
6. [Solucion de Problemas de Red](#solucion-de-problemas-de-red)

---

## Puertos Utilizados

### Tabla de Puertos

| Puerto | Servicio | Protocolo | Acceso | Descripcion |
|--------|----------|-----------|--------|-------------|
| 3000 | Backend API | TCP | Red local/Externa | Servidor Express.js (API REST) |
| 4200 | Frontend Dev | TCP | Red local/Externa | Servidor Angular de desarrollo |
| 3306 | MySQL | TCP | Solo localhost | Base de datos MySQL |

### Detalles de cada Puerto

#### Puerto 3000 - Backend API

**Proposito:**
- API REST para el sistema de Mesa de Servicios
- Manejo de autenticacion y autorizacion
- Operaciones CRUD de casos, usuarios, areas, etc.
- Subida y descarga de archivos adjuntos

**Binding:**
- Por defecto: `0.0.0.0:3000` (todas las interfaces)
- Modificable en: `backend/.env` variable `PORT`

**Protocolo:**
- HTTP en desarrollo
- HTTPS recomendado en produccion

**Acceso:**
```bash
# Local
curl http://localhost:3000/api/health

# Red local
curl http://192.168.1.100:3000/api/health

# Con dominio
curl http://mesaservicios.husrt.local:3000/api/health
```

#### Puerto 4200 - Frontend Development

**Proposito:**
- Servidor de desarrollo de Angular
- Hot reload durante desarrollo
- Hosting de archivos estaticos

**Binding:**
- Por defecto: `0.0.0.0:4200` (todas las interfaces)
- Configurado en: `iniciar_red.sh` comando `ng serve --host 0.0.0.0`

**Protocolo:**
- HTTP en desarrollo
- HTTPS recomendado en produccion

**Acceso:**
```bash
# Local
http://localhost:4200

# Red local
http://192.168.1.100:4200
```

**Nota:** En produccion, el frontend debe compilarse y servirse mediante un servidor web (Nginx/Apache).

#### Puerto 3306 - MySQL

**Proposito:**
- Servidor de base de datos MySQL
- Almacenamiento de datos del sistema

**Binding:**
- Por defecto: `127.0.0.1:3306` (solo localhost)
- No debe exponerse a la red publica

**Acceso:**
```bash
# Solo local
mysql -h localhost -u root -p mesa_servicios_husrt
```

**Seguridad:** Este puerto NO debe ser accesible desde la red externa.

---

## Configuracion de Firewall

### firewalld (Fedora, RHEL, CentOS, openSUSE)

#### Verificar Estado

```bash
sudo systemctl status firewalld
sudo firewall-cmd --state
```

#### Configurar Puertos

```bash
# Permitir puerto 3000 (Backend)
sudo firewall-cmd --permanent --add-port=3000/tcp

# Permitir puerto 4200 (Frontend)
sudo firewall-cmd --permanent --add-port=4200/tcp

# Recargar configuracion
sudo firewall-cmd --reload

# Verificar puertos abiertos
sudo firewall-cmd --list-ports
```

#### Configuracion Avanzada

```bash
# Permitir solo desde una IP especifica
sudo firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="192.168.1.50" port port="3000" protocol="tcp" accept'

# Permitir solo desde una subred
sudo firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="192.168.1.0/24" port port="3000" protocol="tcp" accept'

# Recargar
sudo firewall-cmd --reload
```

#### Eliminar Reglas

```bash
# Eliminar puerto
sudo firewall-cmd --permanent --remove-port=3000/tcp
sudo firewall-cmd --reload
```

### UFW (Ubuntu, Debian)

#### Verificar Estado

```bash
sudo ufw status
```

#### Configurar Puertos

```bash
# Permitir puerto 3000
sudo ufw allow 3000/tcp

# Permitir puerto 4200
sudo ufw allow 4200/tcp

# Verificar reglas
sudo ufw status numbered
```

#### Configuracion Avanzada

```bash
# Permitir solo desde una IP especifica
sudo ufw allow from 192.168.1.50 to any port 3000

# Permitir solo desde una subred
sudo ufw allow from 192.168.1.0/24 to any port 3000

# Verificar
sudo ufw status
```

#### Eliminar Reglas

```bash
# Ver reglas numeradas
sudo ufw status numbered

# Eliminar regla por numero
sudo ufw delete [numero]
```

### iptables (Manual)

#### Verificar Reglas

```bash
sudo iptables -L -n -v
```

#### Configurar Puertos

```bash
# Permitir puerto 3000
sudo iptables -A INPUT -p tcp --dport 3000 -j ACCEPT

# Permitir puerto 4200
sudo iptables -A INPUT -p tcp --dport 4200 -j ACCEPT

# Guardar reglas (Ubuntu/Debian)
sudo iptables-save | sudo tee /etc/iptables/rules.v4

# Guardar reglas (Fedora/RHEL)
sudo service iptables save
```

---

## Configuracion de Red Local

### Obtener IP del Servidor

```bash
# IP local
hostname -I

# IP de interfaz especifica
ip addr show eth0

# Usando ifconfig
ifconfig
```

### Configurar IP Estatica

#### Ubuntu/Debian (Netplan)

Editar `/etc/netplan/01-netcfg.yaml`:

```yaml
network:
  version: 2
  renderer: networkd
  ethernets:
    eth0:
      dhcp4: no
      addresses:
        - 192.168.1.100/24
      gateway4: 192.168.1.1
      nameservers:
        addresses:
          - 8.8.8.8
          - 8.8.4.4
```

Aplicar:
```bash
sudo netplan apply
```

#### Fedora/RHEL/CentOS (NetworkManager)

```bash
sudo nmcli connection modify eth0 ipv4.method manual
sudo nmcli connection modify eth0 ipv4.addresses 192.168.1.100/24
sudo nmcli connection modify eth0 ipv4.gateway 192.168.1.1
sudo nmcli connection modify eth0 ipv4.dns "8.8.8.8 8.8.4.4"
sudo nmcli connection up eth0
```

#### openSUSE (Wicked)

Editar `/etc/sysconfig/network/ifcfg-eth0`:

```ini
BOOTPROTO='static'
IPADDR='192.168.1.100/24'
STARTMODE='auto'
```

Reiniciar red:
```bash
sudo systemctl restart wicked
```

### Configurar DNS Local (Opcional)

Editar `/etc/hosts`:

```
192.168.1.100  mesaservicios.husrt.local
192.168.1.100  backend.husrt.local
192.168.1.100  frontend.husrt.local
```

### Verificar Conectividad

```bash
# Verificar que los puertos esten escuchando
sudo netstat -tulpn | grep -E '3000|4200'

# Alternativa con ss
sudo ss -tulpn | grep -E '3000|4200'

# Desde otra computadora en la red
ping 192.168.1.100
telnet 192.168.1.100 3000
telnet 192.168.1.100 4200
```

---

## Configuracion de Red Externa

### Requerimientos

1. IP publica estatica o dominio con DNS dinamico
2. Router con soporte para port forwarding
3. Firewall correctamente configurado
4. Certificado SSL/TLS para HTTPS

### Port Forwarding en Router

Configurar reglas de NAT/Port Forwarding:

| Puerto Externo | Puerto Interno | IP Interna | Protocolo |
|----------------|----------------|------------|-----------|
| 80 | 3000 | 192.168.1.100 | TCP |
| 443 | 3000 | 192.168.1.100 | TCP |
| 8080 | 4200 | 192.168.1.100 | TCP |

**Nota:** Los puertos externos pueden ser diferentes segun disponibilidad.

### Configuracion de DNS

Si tiene un dominio:

```
A     mesaservicios.husrt.com    →  [IP PUBLICA]
A     api.husrt.com              →  [IP PUBLICA]
CNAME www.mesaservicios.husrt.com → mesaservicios.husrt.com
```

### Configuracion SSL/TLS

Se recomienda usar un proxy inverso (Nginx/Apache) con Let's Encrypt:

```bash
# Instalar certbot
sudo apt-get install certbot  # Ubuntu/Debian
sudo dnf install certbot      # Fedora

# Obtener certificado
sudo certbot certonly --standalone -d mesaservicios.husrt.com
```

---

## Configuracion de Proxy Inverso

### Nginx como Proxy Inverso

#### Instalacion

```bash
# Ubuntu/Debian
sudo apt-get install nginx

# Fedora/RHEL
sudo dnf install nginx

# openSUSE
sudo zypper install nginx
```

#### Configuracion

Crear `/etc/nginx/sites-available/mesaservicios`:

```nginx
# Redireccion HTTP a HTTPS
server {
    listen 80;
    server_name mesaservicios.husrt.com;
    return 301 https://$server_name$request_uri;
}

# Backend API
server {
    listen 443 ssl http2;
    server_name api.husrt.com;

    ssl_certificate /etc/letsencrypt/live/api.husrt.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.husrt.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

# Frontend
server {
    listen 443 ssl http2;
    server_name mesaservicios.husrt.com;

    ssl_certificate /etc/letsencrypt/live/mesaservicios.husrt.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/mesaservicios.husrt.com/privkey.pem;

    location / {
        proxy_pass http://localhost:4200;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Habilitar y reiniciar:
```bash
sudo ln -s /etc/nginx/sites-available/mesaservicios /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Apache como Proxy Inverso

#### Instalacion

```bash
# Ubuntu/Debian
sudo apt-get install apache2

# Fedora/RHEL
sudo dnf install httpd

# openSUSE
sudo zypper install apache2
```

#### Habilitar Modulos

```bash
sudo a2enmod proxy
sudo a2enmod proxy_http
sudo a2enmod ssl
sudo a2enmod headers
```

#### Configuracion

Crear `/etc/apache2/sites-available/mesaservicios.conf`:

```apache
<VirtualHost *:80>
    ServerName mesaservicios.husrt.com
    Redirect permanent / https://mesaservicios.husrt.com/
</VirtualHost>

<VirtualHost *:443>
    ServerName mesaservicios.husrt.com

    SSLEngine on
    SSLCertificateFile /etc/letsencrypt/live/mesaservicios.husrt.com/fullchain.pem
    SSLCertificateKeyFile /etc/letsencrypt/live/mesaservicios.husrt.com/privkey.pem

    ProxyPreserveHost On
    ProxyPass / http://localhost:4200/
    ProxyPassReverse / http://localhost:4200/
</VirtualHost>

<VirtualHost *:443>
    ServerName api.husrt.com

    SSLEngine on
    SSLCertificateFile /etc/letsencrypt/live/api.husrt.com/fullchain.pem
    SSLCertificateKeyFile /etc/letsencrypt/live/api.husrt.com/privkey.pem

    ProxyPreserveHost On
    ProxyPass / http://localhost:3000/
    ProxyPassReverse / http://localhost:3000/
</VirtualHost>
```

Habilitar y reiniciar:
```bash
sudo a2ensite mesaservicios
sudo systemctl restart apache2
```

---

## Solucion de Problemas de Red

### Puerto en Uso

**Problema:** El puerto 3000 o 4200 ya esta en uso

**Solucion:**
```bash
# Encontrar proceso
sudo lsof -i :3000
sudo lsof -i :4200

# Detener proceso
sudo kill -9 [PID]

# O cambiar puerto en configuracion
```

### No se Puede Acceder desde Otra Computadora

**Verificar:**

1. Firewall:
```bash
sudo firewall-cmd --list-ports  # firewalld
sudo ufw status                  # ufw
```

2. Servicio escuchando:
```bash
sudo netstat -tulpn | grep -E '3000|4200'
```

3. Conectividad:
```bash
ping [IP_SERVIDOR]
telnet [IP_SERVIDOR] 3000
```

### Error de CORS

**Problema:** Frontend no puede conectar con Backend

**Solucion:** Verificar configuracion en `backend/.env`:
```env
FRONTEND_URL=http://localhost:4200,http://192.168.1.100:4200
```

### Conexion Rechazada

**Verificar:**

1. Servicio corriendo:
```bash
ps aux | grep node
```

2. Puerto correcto:
```bash
cat backend/.env | grep PORT
```

3. Logs del servicio

### Timeout de Conexion

**Posibles causas:**
- Firewall bloqueando
- Servicio no corriendo
- IP incorrecta
- Problema de enrutamiento

**Verificar:**
```bash
# Ruta hacia el servidor
traceroute [IP_SERVIDOR]

# MTU
ping -M do -s 1472 [IP_SERVIDOR]
```

---

## Comandos Utiles

### Verificar Puertos

```bash
# Todos los puertos escuchando
sudo netstat -tulpn

# Solo puertos especificos
sudo ss -tulpn | grep -E '3000|4200|3306'

# Con lsof
sudo lsof -i -P -n | grep LISTEN
```

### Verificar Conectividad

```bash
# Ping
ping [IP]

# Telnet
telnet [IP] [PUERTO]

# Netcat
nc -zv [IP] [PUERTO]

# Curl
curl -v http://[IP]:[PUERTO]
```

### Logs de Red

```bash
# Logs de firewall (firewalld)
sudo journalctl -u firewalld

# Logs de firewall (ufw)
sudo tail -f /var/log/ufw.log

# Logs del sistema
sudo dmesg | grep -i network
```

---

## Mejores Practicas

1. **Seguridad:**
   - No exponer MySQL (puerto 3306) a la red
   - Usar HTTPS en produccion
   - Configurar rate limiting
   - Implementar autenticacion fuerte

2. **Red:**
   - Usar IP estatica para servidores
   - Documentar configuracion de red
   - Mantener backup de configuraciones

3. **Monitoreo:**
   - Monitorear uso de puertos
   - Revisar logs regularmente
   - Configurar alertas de conectividad

4. **Firewall:**
   - Permitir solo puertos necesarios
   - Revisar reglas periodicamente
   - Documentar cambios en reglas

---

## Referencias

- Firewalld: https://firewalld.org/
- UFW: https://wiki.ubuntu.com/UncomplicatedFirewall
- Nginx: https://nginx.org/
- Apache: https://httpd.apache.org/
