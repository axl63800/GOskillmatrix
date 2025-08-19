# Setup simple des données de test
Write-Host "=== Setup donnees de test ===" -ForegroundColor Green

# Login
$loginBody = '{"email":"admin@skillmatrix.com","password":"admin123"}'
$loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# Recuperer les skills existants
Write-Host "Recuperation des skills..." -ForegroundColor Yellow
$allSkills = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers $headers
Write-Host "Skills disponibles: $($allSkills.Count)" -ForegroundColor Green

# Recuperer les jobs existants
Write-Host "Recuperation des jobs..." -ForegroundColor Yellow
$allJobs = Invoke-RestMethod -Uri "http://localhost:8080/api/jobs" -Method GET -Headers $headers
Write-Host "Jobs disponibles: $($allJobs.Count)" -ForegroundColor Green

# Si il y a des jobs, assigner le premier a l'utilisateur
if ($allJobs.Count -gt 0) {
    $jobId = $allJobs[0].ID
    Write-Host "Attribution du job: $($allJobs[0].name)" -ForegroundColor Yellow
    
    $assignJobData = '{"jobId":' + $jobId + '}'
    try {
        $assignResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/users/me/job" -Method PUT -Body $assignJobData -Headers $headers
        Write-Host "Job assigne avec succes" -ForegroundColor Green
    } catch {
        Write-Host "Erreur assignation job: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Test des skill gaps
Write-Host "Test des skill gaps..." -ForegroundColor Yellow
$skillGaps = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/gaps" -Method GET -Headers $headers
Write-Host "Skill gaps trouves: $($skillGaps.Count)" -ForegroundColor Green

if ($skillGaps.Count -gt 0) {
    Write-Host "Details des gaps:" -ForegroundColor Cyan
    foreach ($gap in $skillGaps) {
        Write-Host "  - $($gap.skill.name): $($gap.currentLevel)/$($gap.requiredLevel) (Gap: $($gap.gap))" -ForegroundColor White
    }
} else {
    Write-Host "Aucun skill gap trouve - verificons pourquoi:" -ForegroundColor Yellow
    
    # Verification utilisateur
    $userInfo = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/me" -Method GET -Headers $headers
    Write-Host "Job ID utilisateur: $($userInfo.jobId)" -ForegroundColor Cyan
    
    if ($userInfo.jobId) {
        # Verification des skills du job
        $job = Invoke-RestMethod -Uri "http://localhost:8080/api/jobs/$($userInfo.jobId)" -Method GET -Headers $headers
        Write-Host "Skills requis pour le job: $($job.skills.Count)" -ForegroundColor Cyan
    }
}
