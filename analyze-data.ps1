# Test des APIs avec les donnees existantes et creation manuelle si necessaire
Write-Host "=== Analyse complete des donnees ===" -ForegroundColor Green

# Login
$loginBody = '{"email":"admin@skillmatrix.com","password":"admin123"}'
$loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# 1. Analyse complete des donnees existantes
Write-Host "1. Analyse des donnees existantes..." -ForegroundColor Yellow

# Skills
$skills = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers $headers
Write-Host "Skills dans la base: $($skills.Count)" -ForegroundColor Green
if ($skills.Count -gt 0) {
    Write-Host "Exemples de skills:" -ForegroundColor Cyan
    $skills[0..4] | ForEach-Object { Write-Host "  - $($_.name) (ID: $($_.ID), Category: $($_.category))" -ForegroundColor White }
}

# Jobs
try {
    $jobs = Invoke-RestMethod -Uri "http://localhost:8080/api/jobs" -Method GET -Headers $headers
    Write-Host "Jobs dans la base: $($jobs.Count)" -ForegroundColor Green
} catch {
    Write-Host "Erreur acces aux jobs: $($_.Exception.Message)" -ForegroundColor Red
}

# User info
$userInfo = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/me" -Method GET -Headers $headers
Write-Host "Utilisateur actuel:" -ForegroundColor Green
Write-Host "  Name: $($userInfo.name)" -ForegroundColor White
Write-Host "  Email: $($userInfo.email)" -ForegroundColor White
Write-Host "  Roles: $($userInfo.roles -join ', ')" -ForegroundColor White
Write-Host "  Job ID: $($userInfo.jobId)" -ForegroundColor White

# User skills
$userSkills = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me" -Method GET -Headers $headers
Write-Host "User skills: $($userSkills.Count)" -ForegroundColor Green

# 2. Test direct de creation d'un skill gap artificiel
Write-Host "`n2. Creation d'un skill gap artificiel..." -ForegroundColor Yellow

# Prendre les 3 premiers skills et les ajouter comme user skills avec niveau bas
if ($skills.Count -ge 3) {
    Write-Host "Ajout de user skills avec niveaux bas..." -ForegroundColor Cyan
    
    for ($i = 0; $i -lt 3; $i++) {
        $skill = $skills[$i]
        $userSkillData = '{"level":1,"interest":3}'
        
        try {
            $response = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me/$($skill.ID)" -Method PUT -Body $userSkillData -Headers $headers
            Write-Host "  User skill ajoute: $($skill.name) niveau 1" -ForegroundColor Green
        } catch {
            Write-Host "  Erreur ajout $($skill.name): $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}

# 3. Test final des skill gaps
Write-Host "`n3. Test final des skill gaps..." -ForegroundColor Yellow
$skillGaps = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/gaps" -Method GET -Headers $headers
Write-Host "Skill gaps: $($skillGaps.Count)" -ForegroundColor Green

if ($skillGaps.Count -eq 0) {
    Write-Host "PROBLEME: Toujours aucun skill gap" -ForegroundColor Red
    Write-Host "CAUSE: L'utilisateur n'a pas de job avec des requirements" -ForegroundColor Red
    Write-Host "SOLUTION: Il faut creer un job avec des JobSkills (skills requis)" -ForegroundColor Yellow
} else {
    Write-Host "SUCCESS: Skill gaps trouvés!" -ForegroundColor Green
    foreach ($gap in $skillGaps) {
        Write-Host "  - $($gap.skill.name): $($gap.currentLevel)/$($gap.requiredLevel) (Gap: $($gap.gap))" -ForegroundColor Cyan
    }
}

Write-Host "`n=== Analyse terminee ===" -ForegroundColor Green
