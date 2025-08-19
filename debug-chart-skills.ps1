# Test détaillé pour comprendre pourquoi tous les skills ne s'affichent pas
Write-Host "=== Debug Graphique Skills Dashboard ===" -ForegroundColor Green

# Login
$loginBody = '{"email":"admin@skillmatrix.com","password":"admin123"}'
$loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# 1. Vérifier les données exactes qui arrivent au frontend
Write-Host "1. Test des user skills (données brutes)..." -ForegroundColor Yellow
$userSkills = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me" -Method GET -Headers $headers

Write-Host "Nombre total de user skills: $($userSkills.Count)" -ForegroundColor Green
Write-Host "Structure des données:" -ForegroundColor Cyan

foreach ($i in 0..($userSkills.Count - 1)) {
    $us = $userSkills[$i]
    $gapToMax = 5 - $us.level
    Write-Host "[$i] Skill: $($us.skill.name)" -ForegroundColor White
    Write-Host "    Level: $($us.level)" -ForegroundColor White
    Write-Host "    Interest: $($us.interest)" -ForegroundColor White
    Write-Host "    Gap to max (5): $gapToMax" -ForegroundColor White
    Write-Host "    Should show in chart: $(if($gapToMax -gt 0) {'YES'} else {'NO'})" -ForegroundColor $(if($gapToMax -gt 0) {'Green'} else {'Red'})
    Write-Host "    Skill object: $($us.skill | ConvertTo-Json -Compress)" -ForegroundColor Gray
    Write-Host ""
}

# 2. Simuler exactement ce que fait le frontend
Write-Host "2. Simulation de la logique frontend..." -ForegroundColor Yellow

$chartData = @()
foreach ($us in $userSkills) {
    $gapValue = [Math]::Max(0, 5 - $us.level)
    $chartItem = @{
        skill = $us.skill
        currentLevel = $us.level
        requiredLevel = 5
        gap = $gapValue
    }
    $chartData += $chartItem
}

Write-Host "Données pour le graphique (simulées):" -ForegroundColor Cyan
Write-Host "Nombre d'éléments dans chartData: $($chartData.Count)" -ForegroundColor Green

foreach ($item in $chartData) {
    Write-Host "- $($item.skill.name): Current=$($item.currentLevel), Required=$($item.requiredLevel), Gap=$($item.gap)" -ForegroundColor White
}

# 3. Filtrer seulement ceux avec des gaps (comme le fait le frontend)
$skillsWithGaps = $chartData | Where-Object { $_.gap -gt 0 }
Write-Host "`nSkills avec gaps > 0: $($skillsWithGaps.Count)" -ForegroundColor Green

foreach ($item in $skillsWithGaps) {
    Write-Host "✓ $($item.skill.name): Gap=$($item.gap)" -ForegroundColor Green
}

# 4. Vérifier s'il y a des problèmes dans les noms des skills
Write-Host "`n3. Vérification des noms de skills..." -ForegroundColor Yellow
foreach ($us in $userSkills) {
    $skillName = $us.skill.name
    $nameLength = $skillName.Length
    $hasSpecialChars = $skillName -match '[^\w\s\-\(\)\.:]'
    
    Write-Host "Skill: '$skillName'" -ForegroundColor White
    Write-Host "  Longueur: $nameLength caractères" -ForegroundColor Cyan
    Write-Host "  Caractères spéciaux: $(if($hasSpecialChars) {'OUI'} else {'NON'})" -ForegroundColor $(if($hasSpecialChars) {'Yellow'} else {'Green'})
    
    if ($nameLength -gt 20) {
        Write-Host "  ⚠ Nom très long - pourrait être tronqué dans le graphique" -ForegroundColor Yellow
    }
}

# 5. JSON exact qui devrait être passé au composant Chart.js
Write-Host "`n4. JSON exact pour Chart.js..." -ForegroundColor Yellow
$skillNames = $userSkills | ForEach-Object { $_.skill.name }
$gapValues = $userSkills | ForEach-Object { [Math]::Max(0, 5 - $_.level) }

$chartConfig = @{
    labels = $skillNames
    datasets = @(
        @{
            label = "Skill Gaps"
            data = $gapValues
            backgroundColor = "rgba(244, 67, 54, 0.7)"
            borderColor = "rgba(244, 67, 54, 1)"
            borderWidth = 1
        }
    )
}

Write-Host "Configuration Chart.js:" -ForegroundColor Cyan
$chartConfig | ConvertTo-Json -Depth 3

Write-Host "`n=== Résumé ===" -ForegroundColor Green
Write-Host "Le graphique DEVRAIT afficher $($userSkills.Count) barres:" -ForegroundColor White
foreach ($i in 0..($userSkills.Count - 1)) {
    $us = $userSkills[$i]
    $gap = 5 - $us.level
    Write-Host "  $($i+1). $($us.skill.name) - Gap: $gap" -ForegroundColor Cyan
}

Write-Host "`nSi vous ne voyez pas toutes ces barres, le problème est dans le frontend Angular." -ForegroundColor Yellow
Write-Host "Vérifiez la console du navigateur (F12) pour des erreurs JavaScript." -ForegroundColor Yellow
