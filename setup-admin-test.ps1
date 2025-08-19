# Création de l'utilisateur admin pour les tests
Write-Host "=== Création utilisateur admin ===" -ForegroundColor Green

# Tentative de création de l'utilisateur admin
$registerBody = '{"email":"admin@skillmatrix.com","password":"admin123","name":"Admin User"}'

try {
    $registerResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/register" -Method POST -Body $registerBody -ContentType "application/json"
    Write-Host "Utilisateur créé avec succès" -ForegroundColor Green
} catch {
    Write-Host "Erreur lors de la création (peut-être que l'utilisateur existe déjà): $($_.Exception.Message)" -ForegroundColor Yellow
}

# Tentative de login
$loginBody = '{"email":"admin@skillmatrix.com","password":"admin123"}'
try {
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    Write-Host "Login réussi!" -ForegroundColor Green
    Write-Host "Token reçu: $($loginResponse.token.Substring(0, 50))..." -ForegroundColor Cyan
    
    # Test rapide des skill gaps
    $headers = @{
        "Authorization" = "Bearer $($loginResponse.token)"
        "Content-Type" = "application/json"
    }
    
    $skillGaps = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/gaps" -Method GET -Headers $headers
    Write-Host "Skill gaps: $($skillGaps.Count) gaps trouvés" -ForegroundColor Green
    
} catch {
    Write-Host "Login échoué: $($_.Exception.Message)" -ForegroundColor Red
}
