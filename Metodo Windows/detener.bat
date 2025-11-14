@echo off
REM Script de Detencion - Mesa de Servicios HUSRT para Windows
REM Ejecutar como Administrador si hay problemas de permisos

echo ============================================================
echo Deteniendo Mesa de Servicios HUSRT
echo ============================================================
echo.

REM Detener proceso en puerto 3000 (Backend)
echo Deteniendo Backend (puerto 3000)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do (
    taskkill /F /PID %%a 2>nul
    if %errorlevel% equ 0 (
        echo   Backend detenido (PID: %%a^)
    )
)

REM Detener proceso en puerto 4200 (Frontend)
echo Deteniendo Frontend (puerto 4200)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :4200 ^| findstr LISTENING') do (
    taskkill /F /PID %%a 2>nul
    if %errorlevel% equ 0 (
        echo   Frontend detenido (PID: %%a^)
    )
)

REM Verificar que se detuvieron
timeout /t 2 /nobreak >nul

netstat -ano | findstr :3000 | findstr LISTENING >nul
if %errorlevel% equ 0 (
    echo.
    echo ADVERTENCIA: Backend aun esta corriendo
) else (
    echo.
    echo Backend detenido correctamente
)

netstat -ano | findstr :4200 | findstr LISTENING >nul
if %errorlevel% equ 0 (
    echo ADVERTENCIA: Frontend aun esta corriendo
) else (
    echo Frontend detenido correctamente
)

echo.
echo ============================================================
echo Sistema detenido
echo ============================================================
echo.
pause
