# --- INICIO DEL SCRIPT LANZADOR UNIFICADO V3 (DEBUG) ---
# Este script ahora vive dentro del proyecto y lo gestiona todo.

# 1. SOLICITAR PRIVILEGIOS DE ADMINISTRADOR
If (-NOT ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")) {
    Write-Host "Solicitando permisos de Administrador..."
    $arguments = "& '" + $myinvocation.mycommand.definition + "'"
    Start-Process powershell -Verb runAs -ArgumentList $arguments
    Exit
}

Write-Host "--- MODO DEBUG ACTIVADO (Ejecutando como Administrador) ---"
Write-Host "La ventana permanecera abierta para que puedas leer los mensajes."
Write-Host ""

# 2. CONFIGURAR LAS RUTAS (Verifica que sean correctas)
# La ruta a TikFinity. Ajusta si la tuya es diferente.
$RutaTikFinity = "C:\Users\usuario\AppData\Local\tikfinity\TikFinity.exe" 

# El directorio del juego. Se establece automáticamente a la carpeta donde está este script.
$DirectorioJuego = $PSScriptRoot

# 3. LANZAR TIKFINITY
Write-Host "Lanzando TikFinity..."
Start-Process -FilePath $RutaTikFinity
Write-Host "TikFinity Lanzado."
Write-Host ""

Write-Host "Esperando 10 segundos para que se inicialice..."
Start-Sleep -Seconds 10
Write-Host ""

# 4. LANZAR LA APLICACION DEL JUEGO
Write-Host "Cambiando al directorio del juego: $DirectorioJuego"
Set-Location -Path $DirectorioJuego
Write-Host "Directorio cambiado con exito."
Write-Host "Ubicacion actual: " -NoNewline
Get-Location
Write-Host ""

Write-Host "Intentando ejecutar 'npm install'. Esto puede tardar..."
npm install
Write-Host "'npm install' completado."
Write-Host ""

Write-Host "Intentando ejecutar 'npm start'..."
npm start
Write-Host "'npm start' ejecutado."
Write-Host ""


Write-Host "--- FIN DEL SCRIPT ---"
Write-Host "El script ha finalizado. Si el juego no se abrio, busca mensajes de ERROR (en rojo) arriba."
pause