# Test direct des skill gaps avec les serveurs en marche
Write-Host "=== Test Skill Gaps Dashboard ===" -ForegroundColor Green

try {
    # 1. Login pour obtenir le token
    Write-Host "1. Login..." -ForegroundColor Yellow
    $loginBody = @{
        email = "admin@skillmatrix.com"
        password = "admin123"
    } | ConvertTo-Json
    
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    
    if (-not $loginResponse.token) {
        Write-Host "ERREUR: Login échoué" -ForegroundColor Red
        exit 1
    }
    
    Write-Host "✓ Login réussi" -ForegroundColor Green
    $token = $loginResponse.token
    
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }
    
    # 2. Vérifier les informations utilisateur
    Write-Host "`n2. Informations utilisateur..." -ForegroundColor Yellow
    $userInfo = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/me" -Method GET -Headers $headers
    Write-Host "✓ Utilisateur: $($userInfo.name)" -ForegroundColor Green
    Write-Host "  Email: $($userInfo.email)" -ForegroundColor Cyan
    Write-Host "  Job ID: $($userInfo.jobId)" -ForegroundColor Cyan
    
    # 3. Test skill gaps API
    Write-Host "`n3. Test Skill Gaps API..." -ForegroundColor Yellow
    $skillGaps = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/gaps" -Method GET -Headers $headers
    
    Write-Host "✓ Skill gaps récupérés" -ForegroundColor Green
    Write-Host "  Type de réponse: $($skillGaps.GetType().Name)" -ForegroundColor Cyan
    Write-Host "  Nombre d'éléments: $($skillGaps.Count)" -ForegroundColor Cyan
    
    if ($skillGaps.Count -gt 0) {
        Write-Host "`n  Détails des skill gaps:" -ForegroundColor White
        for ($i = 0; $i -lt [Math]::Min(3, $skillGaps.Count); $i++) {
            $gap = $skillGaps[$i]
            Write-Host "    Gap $($i+1):" -ForegroundColor White
            Write-Host "      Skill: $($gap.skill.name)" -ForegroundColor White
            Write-Host "      Category: $($gap.skill.category)" -ForegroundColor White
            Write-Host "      Current Level: $($gap.currentLevel)" -ForegroundColor White
            Write-Host "      Required Level: $($gap.requiredLevel)" -ForegroundColor White
            Write-Host "      Gap: $($gap.gap)" -ForegroundColor White
        }
    } else {
        Write-Host "  Aucun skill gap trouvé" -ForegroundColor Yellow
        
        # Si pas de gaps, vérifier pourquoi
        Write-Host "`n4. Diagnostic - Vérification du job..." -ForegroundColor Yellow
        if ($userInfo.jobId) {
            $job = Invoke-RestMethod -Uri "http://localhost:8080/api/jobs/$($userInfo.jobId)" -Method GET -Headers $headers
            Write-Host "  ✓ Job trouvé: $($job.name)" -ForegroundColor Green
            Write-Host "    Description: $($job.description)" -ForegroundColor Cyan
            Write-Host "    Nombre de skills requis: $($job.skills.Count)" -ForegroundColor Cyan
        } else {
            Write-Host "  ⚠ Utilisateur n'a pas de job assigné" -ForegroundColor Yellow
        }
        
        # Vérifier les skills de l'utilisateur
        Write-Host "`n5. Diagnostic - Skills utilisateur..." -ForegroundColor Yellow
        $userSkills = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me" -Method GET -Headers $headers
        Write-Host "  Nombre de skills utilisateur: $($userSkills.Count)" -ForegroundColor Cyan
        
        if ($userSkills.Count -gt 0) {
            Write-Host "  Premiers skills utilisateur:" -ForegroundColor White
            for ($i = 0; $i -lt [Math]::Min(3, $userSkills.Count); $i++) {
                $skill = $userSkills[$i]
                Write-Host "    - $($skill.skill.name): Level $($skill.level)" -ForegroundColor White
            }
        }
    }
    
    # 6. Réponse JSON complète pour debug
    Write-Host "`n6. JSON Response complète:" -ForegroundColor Yellow
    $skillGaps | ConvertTo-Json -Depth 5 | Write-Host
    
    Write-Host "`n=== Test TERMINÉ ===" -ForegroundColor Green
    
} catch {
    Write-Host "ERREUR: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        Write-Host "Status Code: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
    }
}
