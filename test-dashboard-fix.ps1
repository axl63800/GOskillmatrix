# Test de la nouvelle logique dashboard avec user skills
Write-Host "=== Test Dashboard avec User Skills ===" -ForegroundColor Green

# Login
$loginBody = '{"email":"admin@skillmatrix.com","password":"admin123"}'
$loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

Write-Host "1. Test API skill gaps..." -ForegroundColor Yellow
$skillGaps = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/gaps" -Method GET -Headers $headers
Write-Host "Skill gaps: $($skillGaps.Count)" -ForegroundColor Green

Write-Host "2. Test API user skills..." -ForegroundColor Yellow
$userSkills = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me" -Method GET -Headers $headers
Write-Host "User skills: $($userSkills.Count)" -ForegroundColor Green

if ($userSkills.Count -gt 0) {
    Write-Host "User skills details:" -ForegroundColor Cyan
    foreach ($us in $userSkills) {
        $gapToMax = [Math]::Max(0, 5 - $us.level)
        Write-Host "  - $($us.skill.name): Level $($us.level)/5 (Gap to max: $gapToMax)" -ForegroundColor White
    }
    
    # Calculer ce que le dashboard devrait afficher
    $gapsToMax = $userSkills | Where-Object { $_.level -lt 5 }
    Write-Host "`nLe dashboard devrait afficher:" -ForegroundColor Yellow
    Write-Host "  - Skill Gap Count: $($gapsToMax.Count)" -ForegroundColor Cyan
    Write-Host "  - Graphique avec $($userSkills.Count) skills" -ForegroundColor Cyan
}

Write-Host "`n3. Simulation des données pour le graphique..." -ForegroundColor Yellow
if ($userSkills.Count -gt 0) {
    $chartData = @()
    foreach ($us in $userSkills) {
        $chartData += @{
            skillName = $us.skill.name
            currentLevel = $us.level
            gapToMax = [Math]::Max(0, 5 - $us.level)
        }
    }
    
    Write-Host "Données pour le graphique:" -ForegroundColor Cyan
    $chartData | ForEach-Object {
        Write-Host "  - $($_.skillName): Gap $($_.gapToMax)" -ForegroundColor White
    }
}

Write-Host "`nMaintenant ouvrez http://localhost:4200/dashboard pour voir le résultat!" -ForegroundColor Green
Write-Host "=== Test terminé ===" -ForegroundColor Green
