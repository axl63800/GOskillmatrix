# Test complet du Skill Gap avec login réel
Write-Host "=== Test Login et Skill Gap Complet ===" -ForegroundColor Green

try {
    # 1. Test de login
    Write-Host "1. Test de login..." -ForegroundColor Yellow
    $loginBody = @{
        email = "admin@skillmatrix.com"
        password = "admin123"
    } | ConvertTo-Json
    
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    
    if (-not $loginResponse.token) {
        Write-Host "ERREUR: Pas de token reçu" -ForegroundColor Red
        exit 1
    }
    
    Write-Host "✓ Login réussi, token reçu" -ForegroundColor Green
    $token = $loginResponse.token
    
    # 2. Headers pour les requêtes authentifiées
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }
    
    # 3. Test de l'endpoint /api/auth/me pour vérifier l'auth
    Write-Host "`n2. Test /api/auth/me..." -ForegroundColor Yellow
    $meResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/me" -Method GET -Headers $headers
    Write-Host "✓ Utilisateur connecté: $($meResponse.name) ($($meResponse.email))" -ForegroundColor Green
    Write-Host "  Job ID: $($meResponse.jobId)" -ForegroundColor Cyan
    
    # 4. Test de l'endpoint skill gaps
    Write-Host "`n3. Test /api/user-skills/gaps..." -ForegroundColor Yellow
    $skillGapsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/gaps" -Method GET -Headers $headers
    
    Write-Host "✓ Skill gaps récupérés" -ForegroundColor Green
    Write-Host "  Nombre de gaps: $($skillGapsResponse.Count)" -ForegroundColor Cyan
    
    if ($skillGapsResponse.Count -gt 0) {
        Write-Host "`n  Premier gap:" -ForegroundColor White
        $firstGap = $skillGapsResponse[0]
        Write-Host "    Skill: $($firstGap.skill.name)" -ForegroundColor White
        Write-Host "    Current Level: $($firstGap.currentLevel)" -ForegroundColor White
        Write-Host "    Required Level: $($firstGap.requiredLevel)" -ForegroundColor White
        Write-Host "    Gap: $($firstGap.gap)" -ForegroundColor White
    } else {
        Write-Host "  Aucun skill gap trouvé (utilisateur n'a pas de job ou pas de gaps)" -ForegroundColor Yellow
    }
    
    # 5. Test de l'endpoint skills general
    Write-Host "`n4. Test /api/skills..." -ForegroundColor Yellow
    $skillsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers $headers
    Write-Host "✓ Skills généraux récupérés: $($skillsResponse.Count) skills" -ForegroundColor Green
    
    # 6. Test de l'endpoint user skills
    Write-Host "`n5. Test /api/user-skills/me..." -ForegroundColor Yellow
    $userSkillsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me" -Method GET -Headers $headers
    Write-Host "✓ User skills récupérés: $($userSkillsResponse.Count) skills" -ForegroundColor Green
    
    Write-Host "`n=== Test RÉUSSI ===" -ForegroundColor Green
    Write-Host "Tous les endpoints fonctionnent correctement!" -ForegroundColor Green
    
} catch {
    Write-Host "ERREUR: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Status Code: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $errorDetails = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorDetails)
        $errorBody = $reader.ReadToEnd()
        Write-Host "Response Body: $errorBody" -ForegroundColor Red
    }
}
