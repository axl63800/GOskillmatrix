# Test simple du serveur
Write-Host "=== Test Server Simple ===" -ForegroundColor Green

# Test si le serveur répond
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/skills" -Method GET -UseBasicParsing -TimeoutSec 5
    Write-Host "Success! Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "Content: $($response.Content.Substring(0, [Math]::Min(200, $response.Content.Length)))" -ForegroundColor White
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Error details: $($_.Exception.Response)" -ForegroundColor Red
}

Write-Host "=== Test terminé ===" -ForegroundColor Green
