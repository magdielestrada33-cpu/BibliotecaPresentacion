# Herramienta de preparación para Biblioteca Móvil (Windows / PowerShell).
# Requiere Node.js, Android Studio, Android SDK e Internet para instalar dependencias.
# No instala automáticamente el APK en ningún teléfono ni modifica la base de datos.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

function Ejecutar($Comando, [string[]]$Argumentos) {
  Write-Host "`n> $Comando $($Argumentos -join ' ')" -ForegroundColor Cyan
  & $Comando @Argumentos
  if ($LASTEXITCODE -ne 0) { throw "Falló $Comando (código $LASTEXITCODE). Revise el error anterior." }
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'No se encontró Node.js. Abra un PowerShell nuevo después de instalarlo.' }
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) { throw 'No se encontró npm.' }
$version = (node -v).Trim()
Write-Host "Node.js detectado: $version"
if (-not $version.StartsWith('v24.')) {
  Write-Warning 'El ingeniero solicitó Node.js 24.x. Compruebe compatibilidad antes de continuar.'
}

# El ZIP de entrega puede venir sin package-lock.json.
# npm ci solo funciona si existe el lockfile; de lo contrario npm install.
if (Test-Path 'package-lock.json') {
  Ejecutar 'npm.cmd' @('ci')
} else {
  Write-Host 'No hay package-lock.json: instalando dependencias declaradas en package.json.' -ForegroundColor Yellow
  Ejecutar 'npm.cmd' @('install')
}
Ejecutar 'npm.cmd' @('run','build')
if (-not (Test-Path 'android/app/src/main/AndroidManifest.xml')) {
  Ejecutar 'npx.cmd' @('cap','add','android')
}
# HTTP sin cifrar ÚNICAMENTE para pruebas debug en la red privada Wi-Fi.
& (Join-Path $PSScriptRoot 'CONFIGURAR_ANDROID_PRUEBAS.ps1')
if ($LASTEXITCODE -ne 0) { throw 'No se pudo preparar la configuración Android debug.' }
Ejecutar 'npx.cmd' @('cap','sync','android')
Write-Host "`nEl proyecto Android está preparado." -ForegroundColor Green
Write-Host 'Abra Android Studio desde esta carpeta ejecutando: npx cap open android'
Write-Host 'En Android Studio: Build > Build Bundle(s) / APK(s) > Build APK(s).'
Write-Host 'APK esperado: proyBlank\android\app\build\outputs\apk\debug\app-debug.apk'
Write-Host 'La dirección para Android ya está configurada en src/environments/environment.prod.ts (192.168.137.1).'
Write-Host 'Conecte el móvil a la zona Wi-Fi creada por Windows. No hay campo de dirección en el login.'
