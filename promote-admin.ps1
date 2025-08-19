# Promotion de l'utilisateur admin et creation de donnees de test
Write-Host "=== Promotion utilisateur admin ===" -ForegroundColor Green

# Login
$loginBody = '{"email":"admin@skillmatrix.com","password":"admin123"}'
$loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# Verification des infos utilisateur actuelles
Write-Host "1. Verification utilisateur actuel..." -ForegroundColor Yellow
$userInfo = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/me" -Method GET -Headers $headers
Write-Host "Utilisateur: $($userInfo.name)" -ForegroundColor Green
Write-Host "Email: $($userInfo.email)" -ForegroundColor Green
Write-Host "Roles actuels: $($userInfo.roles)" -ForegroundColor Green

# Promotion de l'utilisateur a ADMIN via l'endpoint special
Write-Host "2. Promotion a ADMIN..." -ForegroundColor Yellow
try {
    $promoteResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/promote/$($userInfo.email)" -Method POST -Headers $headers
    Write-Host "Promotion reussie" -ForegroundColor Green
} catch {
    Write-Host "Erreur promotion: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "L'utilisateur a peut-etre deja les droits admin" -ForegroundColor Yellow
}

# Re-verification des roles
Write-Host "3. Verification des nouveaux roles..." -ForegroundColor Yellow
$userInfo = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/me" -Method GET -Headers $headers
Write-Host "Nouveaux roles: $($userInfo.roles)" -ForegroundColor Green

# Maintenant essayons de creer un job
Write-Host "4. Test creation job..." -ForegroundColor Yellow
$jobData = '{"name":"Developpeur Test","description":"Job de test pour skill gaps"}'

try {
    $jobResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/jobs" -Method POST -Body $jobData -Headers $headers
    Write-Host "Job cree avec succes: $($jobResponse.name) (ID: $($jobResponse.ID))" -ForegroundColor Green
    
    # Assigner ce job a l'utilisateur
    $assignJobData = "{`"jobId`":$($jobResponse.ID)}"
    $assignResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/users/me/job" -Method PUT -Body $assignJobData -Headers $headers
    Write-Host "Job assigne a l'utilisateur" -ForegroundColor Green
    
} catch {
    Write-Host "Erreur creation job: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "=== Promotion terminee ===" -ForegroundColor Green
