# Ajout de plus de user skills pour tester le graphique
Write-Host "=== Ajout de plus de user skills ===" -ForegroundColor Green

# Login
$loginBody = '{"email":"admin@skillmatrix.com","password":"admin123"}'
$loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# Recuperer tous les skills disponibles
$allSkills = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers $headers
Write-Host "Skills disponibles: $($allSkills.Count)" -ForegroundColor Green

# Ajouter quelques skills supplementaires avec differents niveaux
$skillsToAdd = @(
    @{skillName="java"; level=2; interest=4},
    @{skillName="Oracle"; level=3; interest=3},
    @{skillName="Docker"; level=1; interest=5},
    @{skillName="React"; level=4; interest=5}
)

foreach ($skillToAdd in $skillsToAdd) {
    # Chercher le skill par nom (partiel)
    $skill = $allSkills | Where-Object { $_.name -like "*$($skillToAdd.skillName)*" } | Select-Object -First 1
    
    if ($skill) {
        Write-Host "Ajout du skill: $($skill.name) (ID: $($skill.ID))" -ForegroundColor Yellow
        
        $userSkillData = @{
            level = $skillToAdd.level
            interest = $skillToAdd.interest
        } | ConvertTo-Json
        
        try {
            $response = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me/$($skill.ID)" -Method PUT -Body $userSkillData -Headers $headers
            Write-Host "  ✓ Ajouté: Level $($skillToAdd.level), Interest $($skillToAdd.interest)" -ForegroundColor Green
        } catch {
            Write-Host "  ✗ Erreur: $($_.Exception.Message)" -ForegroundColor Red
        }
    } else {
        Write-Host "Skill non trouvé: $($skillToAdd.skillName)" -ForegroundColor Red
    }
}

# Verification finale
Write-Host "`nVerification finale des user skills..." -ForegroundColor Yellow
$userSkills = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me" -Method GET -Headers $headers

Write-Host "User skills totaux: $($userSkills.Count)" -ForegroundColor Green
foreach ($us in $userSkills) {
    $gap = 5 - $us.level
    $status = if ($gap -gt 0) { "GAP: $gap" } else { "MAX LEVEL" }
    Write-Host "- $($us.skill.name): Level $($us.level)/5 ($status)" -ForegroundColor $(if ($gap -gt 0) { 'Cyan' } else { 'Green' })
}

$skillsWithGaps = $userSkills | Where-Object { (5 - $_.level) -gt 0 }
Write-Host "`nSkills avec gaps: $($skillsWithGaps.Count)" -ForegroundColor Yellow
Write-Host "Le graphique devrait afficher $($skillsWithGaps.Count) barres." -ForegroundColor Green

Write-Host "`nRafraichissez le dashboard: http://localhost:4200/dashboard" -ForegroundColor Green
