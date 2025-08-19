# Test simple des skill gaps
Write-Host "=== Test Skill Gaps Simple ===" -ForegroundColor Green

# Login
$loginBody = '{"email":"admin@skillmatrix.com","password":"admin123"}'
$loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"

if ($loginResponse.token) {
    Write-Host "Login réussi" -ForegroundColor Green
    $token = $loginResponse.token
    
    # Headers
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }
    
    # Test skill gaps
    try {
        $skillGaps = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/gaps" -Method GET -Headers $headers
        Write-Host "Skill gaps récupérés: $($skillGaps.Count) gaps" -ForegroundColor Green
        
        if ($skillGaps.Count -gt 0) {
            Write-Host "Premier gap: $($skillGaps[0].skill.name) - Gap: $($skillGaps[0].gap)" -ForegroundColor Cyan
        }
        
        # Afficher la réponse JSON
        Write-Host "Réponse JSON:" -ForegroundColor Yellow
        $skillGaps | ConvertTo-Json -Depth 3
        
    } catch {
        Write-Host "Erreur lors de la récupération des skill gaps: $($_.Exception.Message)" -ForegroundColor Red
    }
    
} else {
    Write-Host "Login échoué" -ForegroundColor Red
}
