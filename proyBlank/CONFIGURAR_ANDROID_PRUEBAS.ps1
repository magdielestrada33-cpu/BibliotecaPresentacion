# Ejecutar en PowerShell desde proyBlank DESPUES de npx cap add android.
# Permite conexiones HTTP privadas solamente en APK de PRUEBA (debug).
# No desactiva Play Protect ni corrige posibles fallos del instalador.
$android = Join-Path $PSScriptRoot 'android'
if (-not (Test-Path (Join-Path $android 'app\src\main\AndroidManifest.xml'))) {
  Write-Error 'No existe el proyecto Android. Ejecute npx cap add android primero.'
  exit 1
}
$debug = Join-Path $android 'app\src\debug\AndroidManifest.xml'
New-Item -ItemType Directory -Force (Split-Path $debug) | Out-Null
if (Test-Path $debug) {
  $xml = Get-Content $debug -Raw -Encoding UTF8
  if ($xml -notmatch 'android:usesCleartextTraffic') {
    $xml = $xml -replace '<application', '<application android:usesCleartextTraffic="true"'
    [System.IO.File]::WriteAllText($debug,$xml,(New-Object System.Text.UTF8Encoding($false)))
  }
} else {
  $xml = '<manifest xmlns:android="http://schemas.android.com/apk/res/android"><application android:usesCleartextTraffic="true" /></manifest>'
  [System.IO.File]::WriteAllText($debug,$xml,(New-Object System.Text.UTF8Encoding($false)))
}
Write-Host 'Android debug configurado para HTTP de pruebas.'
Write-Host 'Este cambio NO afecta el APK release y NO soluciona por si solo un fallo de instalacion.'
Write-Host 'Luego ejecute npm run build, npx cap sync android y genere Build APK(s) en Android Studio.'
