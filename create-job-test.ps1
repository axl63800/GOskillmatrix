# Creation d'un job avec skills requis pour generer des gaps
Write-Host "=== Creation job avec requirements ===" -ForegroundColor Green

# Login
$loginBody = '{"email":"admin@skillmatrix.com","password":"admin123"}'
$loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# 1. Creer un job
Write-Host "1. Creation du job..." -ForegroundColor Yellow
$jobData = '{"name":"Developpeur Full Stack","description":"Poste necessitant React, Node.js et TypeScript"}'

try {
    $jobResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/jobs" -Method POST -Body $jobData -Headers $headers
    $jobId = $jobResponse.ID
    Write-Host "Job cree avec succes: $($jobResponse.name) (ID: $jobId)" -ForegroundColor Green
    
    # 2. Assigner le job a l'utilisateur
    Write-Host "2. Attribution du job..." -ForegroundColor Yellow
    $assignJobData = "{`"jobId`":$jobId}"
    $assignResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/users/me/job" -Method PUT -Body $assignJobData -Headers $headers
    Write-Host "Job assigne a l'utilisateur" -ForegroundColor Green
    
    # 3. Recuperer quelques skills pour les requirements
    Write-Host "3. Recuperation des skills..." -ForegroundColor Yellow
    $allSkills = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers $headers
    
    # Trouver des skills communs
    $reactSkill = $allSkills | Where-Object { $_.name -like "*React*" -or $_.name -like "*JavaScript*" } | Select-Object -First 1
    $nodeSkill = $allSkills | Where-Object { $_.name -like "*Node*" -or $_.name -like "*Backend*" } | Select-Object -First 1
    $pythonSkill = $allSkills | Where-Object { $_.name -like "*Python*" } | Select-Object -First 1
    
    Write-Host "Skills selectionnes:" -ForegroundColor Cyan
    if ($reactSkill) { Write-Host "  - $($reactSkill.name) (ID: $($reactSkill.ID))" -ForegroundColor White }
    if ($nodeSkill) { Write-Host "  - $($nodeSkill.name) (ID: $($nodeSkill.ID))" -ForegroundColor White }
    if ($pythonSkill) { Write-Host "  - $($pythonSkill.name) (ID: $($pythonSkill.ID))" -ForegroundColor White }
    
    # 4. Ajouter quelques user skills avec niveaux bas pour creer des gaps
    Write-Host "4. Ajout de user skills avec niveaux bas..." -ForegroundColor Yellow
    if ($reactSkill) {
        $userSkillData = "{`"level`":2,`"interest`":4}"
        try {
            Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me/$($reactSkill.ID)" -Method PUT -Body $userSkillData -Headers $headers
            Write-Host "  User skill ajoute: $($reactSkill.name) niveau 2" -ForegroundColor Green
        } catch { Write-Host "  Erreur ajout user skill: $($_.Exception.Message)" -ForegroundColor Red }
    }
    
    if ($pythonSkill) {
        $userSkillData = "{`"level`":1,`"interest`":3}"
        try {
            Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me/$($pythonSkill.ID)" -Method PUT -Body $userSkillData -Headers $headers
            Write-Host "  User skill ajoute: $($pythonSkill.name) niveau 1" -ForegroundColor Green
        } catch { Write-Host "  Erreur ajout user skill: $($_.Exception.Message)" -ForegroundColor Red }
    }
    
    # 5. Test final
    Write-Host "5. Test des skill gaps..." -ForegroundColor Yellow
    $skillGaps = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/gaps" -Method GET -Headers $headers
    Write-Host "Skill gaps trouvés: $($skillGaps.Count)" -ForegroundColor Green
    
    if ($skillGaps.Count -gt 0) {
        Write-Host "Details des gaps:" -ForegroundColor Cyan
        foreach ($gap in $skillGaps) {
            Write-Host "  - $($gap.skill.name): Level $($gap.currentLevel)/$($gap.requiredLevel) (Gap: $($gap.gap))" -ForegroundColor White
        }
    } else {
        Write-Host "Toujours aucun gap - le job n'a pas de skills requis associes" -ForegroundColor Yellow
        Write-Host "NOTE: Il faut associer des skills au job via l'interface JobSkill" -ForegroundColor Yellow
    }
    
} catch {
    Write-Host "Erreur: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "=== Creation terminee ===" -ForegroundColor Green
