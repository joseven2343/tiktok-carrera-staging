@echo off
TITLE Proyecto - Instalador y Arrancador

ECHO.
ECHO ==========================================================
ECHO    INSTALADOR Y ARRANCADOR AUTOMATICO
ECHO ==========================================================
ECHO.
ECHO Este script preparara y lanzara la aplicacion.
ECHO.

REM --- Paso 1: Comprobar si Node.js esta instalado ---
node -v >nul 2>nul
if %errorlevel% neq 0 (
    ECHO [ERROR] Node.js no esta instalado o no se encuentra en el PATH.
    ECHO Por favor, instala Node.js desde https://nodejs.org/ y vuelve a intentarlo.
    ECHO.
    pause
    exit
)

ECHO [PASO 1 de 2] Node.js detectado. Procediendo a instalar dependencias...
ECHO Esto puede tardar uno o dos minutos la primera vez. Por favor, espera...
ECHO.

REM --- Paso 2: Instalar las dependencias de forma segura ---
npm install

ECHO.
ECHO [PASO 2 de 2] Dependencias instaladas correctamente.
ECHO.
ECHO ==========================================================
ECHO            Lanzando la aplicacion...
ECHO ==========================================================
ECHO.

REM --- Paso 3: Lanzar la aplicacion ---
npm start

ECHO.
ECHO La aplicacion se ha cerrado. Puedes cerrar esta ventana.
pause