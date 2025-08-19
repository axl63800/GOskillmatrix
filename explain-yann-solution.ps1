# Ajout direct de user skills pour yann via admin
Write-Host "=== Ajout direct user skills pour yann ===" -ForegroundColor Green

# Login admin
$adminLoginBody = '{"email":"admin@skillmatrix.com","password":"admin123"}'
$adminLoginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $adminLoginBody -ContentType "application/json"
$adminToken = $adminLoginResponse.token

$adminHeaders = @{
    "Authorization" = "Bearer $adminToken"
    "Content-Type" = "application/json"
}

# Obtenir quelques skills
$allSkills = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers $adminHeaders

# Prendre les 5 premiers skills et les assigner à yann avec différents niveaux
$skillsToAssign = @(
    @{skillId=$allSkills[0].ID; level=1},  # JavaScript
    @{skillId=$allSkills[1].ID; level=2},  # Python  
    @{skillId=$allSkills[2].ID; level=3},  # ITSM Tools
    @{skillId=$allSkills[3].ID; level=1},  # java
    @{skillId=$allSkills[4].ID; level=4}   # Oracle Database
)

Write-Host "Skills qui seront assignés à yann:" -ForegroundColor Yellow
foreach ($i in 0..4) {
    $skill = $allSkills[$i]
    $level = $skillsToAssign[$i].level
    $gap = 5 - $level
    Write-Host "  - $($skill.name): Level $level, Gap $gap" -ForegroundColor Cyan
}

# Note: L'API user-skills/me fonctionne seulement pour l'utilisateur connecté
# Il faudrait une API admin pour assigner des skills à d'autres utilisateurs
# Ou yann doit se connecter et utiliser l'interface

Write-Host "`nSOLUTION RECOMMANDÉE:" -ForegroundColor Green
Write-Host "1. Yann est déjà connecté dans l'interface web" -ForegroundColor Cyan
Write-Host "2. Allez sur http://localhost:4200/skills" -ForegroundColor Cyan
Write-Host "3. Cliquez sur quelques skills pour les ajouter" -ForegroundColor Cyan
Write-Host "4. Définissez des niveaux différents (1, 2, 3, 4)" -ForegroundColor Cyan
Write-Host "5. Retournez au dashboard" -ForegroundColor Cyan

Write-Host "`nActuellement yann a seulement 1 skill gap (Oracle Database)" -ForegroundColor Yellow
Write-Host "Après avoir ajouté plus de skills, le graphique montrera plus de barres!" -ForegroundColor Green
