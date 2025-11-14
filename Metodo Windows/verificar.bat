@echo off
REM Script de Verificacion - Mesa de Servicios HUSRT para Windows

echo ============================================================
echo Verificacion del Sistema - Mesa de Servicios HUSRT
echo ============================================================
echo.

REM Verificar Node.js
echo [1/6] Verificando Node.js...
where node >nul 2>nul
if %errorlevel% equ 0 (
    for /f "tokens=*" %%a in ('node --version') do set NODE_VERSION=%%a
    echo   [OK] Node.js instalado: !NODE_VERSION!
) else (
    echo   [ERROR] Node.js NO instalado
)
echo.

REM Verificar npm
echo [2/6] Verificando npm...
where npm >nul 2>nul
if %errorlevel% equ 0 (
    for /f "tokens=*" %%a in ('npm --version') do set NPM_VERSION=%%a
    echo   [OK] npm instalado: !NPM_VERSION!
) else (
    echo   [ERROR] npm NO instalado
)
echo.

REM Verificar MySQL
echo [3/6] Verificando MySQL...
net start | findstr /i "MySQL" >nul
if %errorlevel% equ 0 (
    echo   [OK] MySQL corriendo
) else (
    echo   [ADVERTENCIA] MySQL NO esta corriendo
)
echo.

REM Verificar Angular CLI
echo [4/6] Verificando Angular CLI...
where ng >nul 2>nul
if %errorlevel% equ 0 (
    echo   [OK] Angular CLI instalado
) else (
    echo   [ERROR] Angular CLI NO instalado
)
echo.

REM Verificar puertos
echo [5/6] Verificando puertos...

netstat -ano | findstr :3000 | findstr LISTENING >nul
if %errorlevel% equ 0 (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do set BACKEND_PID=%%a
    echo   [OK] Backend corriendo en puerto 3000 (PID: !BACKEND_PID!^)
) else (
    echo   [INFO] Puerto 3000 disponible (Backend no iniciado^)
)

netstat -ano | findstr :4200 | findstr LISTENING >nul
if %errorlevel% equ 0 (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :4200 ^| findstr LISTENING') do set FRONTEND_PID=%%a
    echo   [OK] Frontend corriendo en puerto 4200 (PID: !FRONTEND_PID!^)
) else (
    echo   [INFO] Puerto 4200 disponible (Frontend no iniciado^)
)

netstat -ano | findstr :3306 | findstr LISTENING >nul
if %errorlevel% equ 0 (
    echo   [OK] MySQL escuchando en puerto 3306
) else (
    echo   [ADVERTENCIA] Puerto 3306 no escuchando
)
echo.

REM Verificar archivos del proyecto
echo [6/6] Verificando estructura del proyecto...
set DIR=%~dp0
set DIR=%DIR:~0,-1%

if exist "%DIR%\backend\package.json" (
    echo   [OK] Backend encontrado
) else (
    echo   [ERROR] Backend NO encontrado
)

if exist "%DIR%\frontend\package.json" (
    echo   [OK] Frontend encontrado
) else (
    echo   [ERROR] Frontend NO encontrado
)

if exist "%DIR%\backend\.env" (
    echo   [OK] Archivo .env encontrado
) else (
    echo   [ADVERTENCIA] Archivo .env NO encontrado
)

if exist "%DIR%\database\schema_only.sql" (
    echo   [OK] Archivos de base de datos encontrados
) else (
    echo   [ADVERTENCIA] Archivos SQL NO encontrados
)
echo.

REM Informacion del sistema
echo ============================================================
echo Informacion del Sistema
echo ============================================================
echo.

REM IP Local
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do set IP=%%a
set IP=%IP:~1%
echo IP Local: %IP%

REM Espacio en disco
for /f "tokens=3" %%a in ('dir /-c ^| findstr /c:"bytes free"') do set DISK_FREE=%%a
echo Espacio libre: %DISK_FREE% bytes

echo.
echo ============================================================
echo Verificacion completada
echo ============================================================
echo.
pause
