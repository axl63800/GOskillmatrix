# Test de l'API Skill Gaps pour déboguer le graphique
Write-Host "=== Test API Skill Gaps ===" -ForegroundColor Green

# 1. Test de login pour obtenir le token
Write-Host "1. Login..." -ForegroundColor Yellow
$loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body (@{
    email = "admin@skillmatrix.com"
    password = "admin123"
} | ConvertTo-Json) -ContentType "application/json"

if (-not $loginResponse.token) {
    Write-Host "ERREUR: Login failed" -ForegroundColor Red
    exit 1
}

$token = $loginResponse.token
Write-Host "Token obtenu: $($token.Substring(0, 20))..." -ForegroundColor Green

# 2. Test de l'API skill gaps
Write-Host "`n2. Test API /api/user-skills/gaps..." -ForegroundColor Yellow
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

try {
    $skillGapsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/gaps" -Method GET -Headers $headers
    Write-Host "Réponse API skill gaps:" -ForegroundColor Green
    $skillGapsResponse | ConvertTo-Json -Depth 5 | Write-Host
    
    Write-Host "`nNombre de skill gaps retournés: $($skillGapsResponse.Count)" -ForegroundColor Cyan
    
    if ($skillGapsResponse.Count -gt 0) {
        Write-Host "`nPremier élément de la réponse:" -ForegroundColor Cyan
        $skillGapsResponse[0] | ConvertTo-Json -Depth 3 | Write-Host
    }
    
} catch {
    Write-Host "ERREUR API skill gaps: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Response: $($_.Exception.Response)" -ForegroundColor Red
}

# 3. Test de l'API skills pour comparaison
Write-Host "`n3. Test API /api/skills..." -ForegroundColor Yellow
try {
    $skillsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers $headers
    Write-Host "Réponse API skills:" -ForegroundColor Green
    Write-Host "Nombre de skills: $($skillsResponse.Count)" -ForegroundColor Cyan
    
    if ($skillsResponse.Count -gt 0) {
        Write-Host "`nPremiers skills:" -ForegroundColor Cyan
        $skillsResponse[0..2] | ForEach-Object {
            Write-Host "- ID: $($_.id), Name: $($_.name), Category: $($_.category)" -ForegroundColor White
        }
    }
    
} catch {
    Write-Host "ERREUR API skills: $($_.Exception.Message)" -ForegroundColor Red
}

# 4. Test de l'API user skills
Write-Host "`n4. Test API /api/user-skills/me..." -ForegroundColor Yellow
try {
    $userSkillsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me" -Method GET -Headers $headers
    Write-Host "Réponse API user skills:" -ForegroundColor Green
    Write-Host "Nombre de user skills: $($userSkillsResponse.Count)" -ForegroundColor Cyan
    
    if ($userSkillsResponse.Count -gt 0) {
        Write-Host "`nPremiers user skills:" -ForegroundColor Cyan
        $userSkillsResponse[0..2] | ForEach-Object {
            Write-Host "- Skill: $($_.skill.name), Level: $($_.level), Target: $($_.target_level)" -ForegroundColor White
        }
    }
    
} catch {
    Write-Host "ERREUR API user skills: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Test terminé ===" -ForegroundColor Green
