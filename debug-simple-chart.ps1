# Debug simple du graphique skills
Write-Host "=== Debug Graphique Skills ===" -ForegroundColor Green

# Login
$loginBody = '{"email":"admin@skillmatrix.com","password":"admin123"}'
$loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# Recuperer les user skills
$userSkills = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me" -Method GET -Headers $headers

Write-Host "Nombre total de user skills: $($userSkills.Count)" -ForegroundColor Green

foreach ($us in $userSkills) {
    $gap = 5 - $us.level
    Write-Host "- $($us.skill.name): Level $($us.level), Gap $gap" -ForegroundColor Cyan
}

# Simulation des donnees pour Chart.js
$skillNames = @()
$gapValues = @()

foreach ($us in $userSkills) {
    $skillNames += $us.skill.name
    $gapValues += (5 - $us.level)
}

Write-Host "`nDonnees pour Chart.js:" -ForegroundColor Yellow
Write-Host "Labels: $($skillNames -join ', ')" -ForegroundColor White
Write-Host "Values: $($gapValues -join ', ')" -ForegroundColor White

Write-Host "`nTOUS CES SKILLS DEVRAIENT APPARAITRE DANS LE GRAPHIQUE" -ForegroundColor Green
Write-Host "Si ce n'est pas le cas, il y a un probleme dans le code Angular." -ForegroundColor Yellow
