# Ajout simple de user skills
Write-Host "=== Ajout user skills ===" -ForegroundColor Green

# Login
$loginBody = '{"email":"admin@skillmatrix.com","password":"admin123"}'
$loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# Recuperer les skills
$allSkills = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers $headers

# Trouver java et Oracle
$javaSkill = $allSkills | Where-Object { $_.name -like "*java*" } | Select-Object -First 1
$oracleSkill = $allSkills | Where-Object { $_.name -like "*Oracle*" } | Select-Object -First 1

# Ajouter java niveau 2
if ($javaSkill) {
    Write-Host "Ajout Java niveau 2..." -ForegroundColor Yellow
    $userSkillData = '{"level":2,"interest":4}'
    try {
        Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me/$($javaSkill.ID)" -Method PUT -Body $userSkillData -Headers $headers
        Write-Host "Java ajoute avec succes" -ForegroundColor Green
    } catch {
        Write-Host "Erreur Java: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Ajouter Oracle niveau 3
if ($oracleSkill) {
    Write-Host "Ajout Oracle niveau 3..." -ForegroundColor Yellow
    $userSkillData = '{"level":3,"interest":3}'
    try {
        Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me/$($oracleSkill.ID)" -Method PUT -Body $userSkillData -Headers $headers
        Write-Host "Oracle ajoute avec succes" -ForegroundColor Green
    } catch {
        Write-Host "Erreur Oracle: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Verification
$userSkills = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me" -Method GET -Headers $headers
Write-Host "`nUser skills totaux: $($userSkills.Count)" -ForegroundColor Green

foreach ($us in $userSkills) {
    $gap = 5 - $us.level
    Write-Host "- $($us.skill.name): Level $($us.level), Gap $gap" -ForegroundColor Cyan
}

Write-Host "`nTous ces skills devraient apparaitre dans le graphique!" -ForegroundColor Green
