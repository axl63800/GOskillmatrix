# Setup des données de test pour skill gaps
Write-Host "=== Setup données de test ===" -ForegroundColor Green

# Login
$loginBody = '{"email":"admin@skillmatrix.com","password":"admin123"}'
$loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# 1. Créer quelques skills si ils n'existent pas
Write-Host "1. Création des skills..." -ForegroundColor Yellow
$skills = @(
    @{name="React"; description="Frontend framework"; category="Frontend"},
    @{name="Node.js"; description="Backend runtime"; category="Backend"},
    @{name="TypeScript"; description="Typed JavaScript"; category="Programming"},
    @{name="Docker"; description="Containerization"; category="DevOps"}
)

$skillIds = @{}
foreach ($skill in $skills) {
    try {
        $skillBody = $skill | ConvertTo-Json
        $skillResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method POST -Body $skillBody -Headers $headers
        $skillIds[$skill.name] = $skillResponse.ID
        Write-Host "  ✓ Skill créé: $($skill.name) (ID: $($skillResponse.ID))" -ForegroundColor Green
    } catch {
        Write-Host "  Skill $($skill.name) existe peut-être déjà" -ForegroundColor Yellow
    }
}

# 2. Récupérer tous les skills pour avoir les IDs
$allSkills = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers $headers
Write-Host "Skills disponibles: $($allSkills.Count)" -ForegroundColor Cyan

# Récupérer les IDs des skills créés
foreach ($skill in $allSkills) {
    if ($skill.name -in @("React", "Node.js", "TypeScript", "Docker")) {
        $skillIds[$skill.name] = $skill.ID
    }
}

# 3. Créer un job avec des requirements
Write-Host "`n2. Création d'un job..." -ForegroundColor Yellow
$jobData = @{
    name = "Développeur Full Stack"
    description = "Développeur avec compétences frontend et backend"
} | ConvertTo-Json

try {
    $jobResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/jobs" -Method POST -Body $jobData -Headers $headers
    $jobId = $jobResponse.ID
    Write-Host "  ✓ Job créé: $($jobResponse.name) (ID: $jobId)" -ForegroundColor Green
    
    # 4. Assigner le job à l'utilisateur admin
    Write-Host "`n3. Attribution du job à l'utilisateur..." -ForegroundColor Yellow
    $assignJobData = @{
        jobId = $jobId
    } | ConvertTo-Json
    
    $assignResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/users/me/job" -Method PUT -Body $assignJobData -Headers $headers
    Write-Host "  ✓ Job assigné à l'utilisateur" -ForegroundColor Green
    
    # 5. Ajouter quelques skills à l'utilisateur avec des niveaux inférieurs
    Write-Host "`n4. Ajout de skills utilisateur..." -ForegroundColor Yellow
    $userSkillsToAdd = @(
        @{skillId=$skillIds["React"]; level=2; interest=4},
        @{skillId=$skillIds["TypeScript"]; level=1; interest=3}
    )
    
    foreach ($userSkill in $userSkillsToAdd) {
        if ($userSkill.skillId) {
            try {
                $userSkillBody = $userSkill | ConvertTo-Json
                $response = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me/$($userSkill.skillId)" -Method PUT -Body $userSkillBody -Headers $headers
                Write-Host "  ✓ User skill ajouté: Skill ID $($userSkill.skillId), Level $($userSkill.level)" -ForegroundColor Green
            } catch {
                Write-Host "  Erreur ajout user skill: $($_.Exception.Message)" -ForegroundColor Red
            }
        }
    }
    
    # 6. Test final des skill gaps
    Write-Host "`n5. Test des skill gaps..." -ForegroundColor Yellow
    $skillGaps = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/gaps" -Method GET -Headers $headers
    Write-Host "  Skill gaps trouvés: $($skillGaps.Count)" -ForegroundColor Green
    
    if ($skillGaps.Count -gt 0) {
        foreach ($gap in $skillGaps) {
            Write-Host "    - $($gap.skill.name): Level $($gap.currentLevel)/$($gap.requiredLevel) (Gap: $($gap.gap))" -ForegroundColor Cyan
        }
    }
    
} catch {
    Write-Host "Erreur: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Setup terminé ===" -ForegroundColor Green
