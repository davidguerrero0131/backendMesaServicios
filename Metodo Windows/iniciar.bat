@echo off
REM Script de Inicio - Mesa de Servicios HUSRT para Windows
REM Ejecutar como Administrador si hay problemas de permisos

echo ============================================================
echo Iniciando Mesa de Servicios HUSRT
echo ============================================================
echo.

REM Obtener IP local
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do set IP=%%a
set IP=%IP:~1%

echo IP del servidor: %IP%
echo.

REM Verificar si los puertos estan en uso
echo Verificando puertos...
netstat -ano | findstr :3000 | findstr LISTENING >nul
if %errorlevel% equ 0 (
    echo ADVERTENCIA: Puerto 3000 ya esta en uso
    echo Detengalo primero con detener.bat
    pause
    exit /b 1
)

netstat -ano | findstr :4200 | findstr LISTENING >nul
if %errorlevel% equ 0 (
    echo ADVERTENCIA: Puerto 4200 ya esta en uso
    echo Detengalo primero con detener.bat
    pause
    exit /b 1
)

echo Puertos disponibles
echo.

REM Obtener directorio actual
set DIR=%~dp0
set DIR=%DIR:~0,-1%

REM Verificar que existan los directorios
if not exist "%DIR%\backend" (
    echo ERROR: No se encuentra el directorio backend
    pause
    exit /b 1
)

if not exist "%DIR%\frontend" (
    echo ERROR: No se encuentra el directorio frontend
    pause
    exit /b 1
)

echo Iniciando Backend...
start "Mesa Servicios Backend" cmd /k "cd /d %DIR%\backend && npm start"
timeout /t 5 /nobreak >nul
echo Backend iniciado
echo.

echo Iniciando Frontend...
start "Mesa Servicios Frontend" cmd /k "cd /d %DIR%\frontend && ng serve --host 0.0.0.0"
timeout /t 10 /nobreak >nul
echo Frontend iniciado
echo.

echo.
echo ============================================================
echo SISTEMA INICIADO CORRECTAMENTE
echo ============================================================
echo.
echo Acceso desde esta computadora:
echo   Frontend: http://localhost:4200
echo   Backend:  http://localhost:3000
echo.
echo Acceso desde otras computadoras en la red:
echo   Frontend: http://%IP%:4200
echo   Backend:  http://%IP%:3000
echo.
echo INSTRUCCIONES:
echo   - Las ventanas del Backend y Frontend deben permanecer abiertas
echo   - Para detener el sistema, ejecute detener.bat
echo   - Para ver logs, revise las ventanas del Backend y Frontend
echo.
echo Presione cualquier tecla para cerrar esta ventana...
pause >nul
