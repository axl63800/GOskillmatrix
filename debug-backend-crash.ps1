# Test pour diagnostiquer le problème du serveur backend
Write-Host "=== Diagnostic Backend ===" -ForegroundColor Green

# Redémarrons le serveur avec plus de debug
Write-Host "1. Vérification du code source..." -ForegroundColor Yellow

# Lançons le serveur avec des informations de debug
$env:GIN_MODE = "debug"
Set-Location "C:\BUSDATA\project\skillmatrix\backend"

Write-Host "Démarrage du serveur..." -ForegroundColor Yellow
$process = Start-Process -FilePath "go" -ArgumentList "run", "." -PassThru -NoNewWindow

Start-Sleep -Seconds 3

# Vérifier si le processus est toujours actif
if ($process.HasExited) {
    Write-Host "ERREUR: Le serveur s'est arrêté avec le code d'erreur: $($process.ExitCode)" -ForegroundColor Red
    Write-Host "0xc000013a indique généralement un problème de segmentation fault" -ForegroundColor Red
} else {
    Write-Host "Serveur démarré avec PID: $($process.Id)" -ForegroundColor Green
    
    # Test simple
    Start-Sleep -Seconds 2
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:8080/api/skills" -Method GET -UseBasicParsing
        Write-Host "Test API réussi: Status $($response.StatusCode)" -ForegroundColor Green
    } catch {
        Write-Host "Test API échoué: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # Arrêter le processus
    $process.Kill()
}

Write-Host "=== Diagnostic terminé ===" -ForegroundColor Green
