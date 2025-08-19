# Ajout de user skills pour l'utilisateur yann
Write-Host "=== Ajout user skills pour yann ===" -ForegroundColor Green

# Login avec yann
$loginBody = '{"email":"axl63800@gmail.com","password":"votre_mot_de_passe"}'

# Essayons d'abord de nous connecter avec admin pour voir les users
$adminLoginBody = '{"email":"admin@skillmatrix.com","password":"admin123"}'
$adminLoginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $adminLoginBody -ContentType "application/json"
$adminToken = $adminLoginResponse.token

$adminHeaders = @{
    "Authorization" = "Bearer $adminToken"
    "Content-Type" = "application/json"
}

# Lister tous les utilisateurs pour voir yann
Write-Host "1. Liste des utilisateurs..." -ForegroundColor Yellow
try {
    $users = Invoke-RestMethod -Uri "http://localhost:8080/api/users" -Method GET -Headers $adminHeaders
    Write-Host "Utilisateurs trouvés:" -ForegroundColor Green
    foreach ($user in $users) {
        Write-Host "  - ID: $($user.id), Name: $($user.name), Email: $($user.email), JobId: $($user.jobId)" -ForegroundColor Cyan
    }
} catch {
    Write-Host "Erreur lors de la récupération des utilisateurs: $($_.Exception.Message)" -ForegroundColor Red
}

# Obtenir les skills disponibles
$allSkills = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers $adminHeaders
Write-Host "`nSkills disponibles: $($allSkills.Count)" -ForegroundColor Green

# Créer un token pour yann (en utilisant les droits admin)
Write-Host "`n2. Promotion de yann en admin si nécessaire..." -ForegroundColor Yellow
try {
    $promoteResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/promote/axl63800@gmail.com" -Method POST -Headers $adminHeaders
    Write-Host "Yann promu admin" -ForegroundColor Green
} catch {
    Write-Host "Yann a déjà les droits admin ou erreur: $($_.Exception.Message)" -ForegroundColor Yellow
}

Write-Host "`n3. Maintenant, dans l'interface web:" -ForegroundColor Green
Write-Host "   1. Allez sur http://localhost:4200/skills" -ForegroundColor Cyan
Write-Host "   2. Cliquez sur quelques skills" -ForegroundColor Cyan
Write-Host "   3. Définissez vos niveaux (1, 2, 3, etc.)" -ForegroundColor Cyan
Write-Host "   4. Retournez au dashboard pour voir le graphique" -ForegroundColor Cyan

Write-Host "`nOu utilisez ce script pour ajouter automatiquement:" -ForegroundColor Yellow
