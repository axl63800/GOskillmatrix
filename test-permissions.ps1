# Test des permissions pour un utilisateur administrateur

Write-Host "🔍 Test des permissions completes pour un utilisateur admin" -ForegroundColor Cyan

# 1. Test de connexion
Write-Host "`n1. Test de connexion..." -ForegroundColor Yellow
# REMARQUE: Remplacez par vos propres identifiants de test
$loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Headers @{"Content-Type"="application/json"} -Body '{"email":"votre-email@exemple.com","password":"votre-mot-de-passe"}'
$token = $loginResponse.token
Write-Host "✅ Connexion réussie, token obtenu" -ForegroundColor Green

# 2. Test des informations utilisateur
Write-Host "`n2. Test des informations utilisateur..." -ForegroundColor Yellow
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}
$userInfo = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/me" -Method GET -Headers $headers
Write-Host "✅ Informations utilisateur:" -ForegroundColor Green
Write-Host "   📧 Email: $($userInfo.email)" -ForegroundColor White
Write-Host "   👤 Nom: $($userInfo.name)" -ForegroundColor White
Write-Host "   🏷️  Rôles: $($userInfo.roles -join ', ')" -ForegroundColor White

# 3. Test d'accès aux utilisateurs (droit ADMIN)
Write-Host "`n3. Test d'accès aux utilisateurs (droit ADMIN)..." -ForegroundColor Yellow
try {
    $users = Invoke-RestMethod -Uri "http://localhost:8080/api/users" -Method GET -Headers $headers
    Write-Host "✅ Accès aux utilisateurs autorisé ($($users.Count) utilisateurs)" -ForegroundColor Green
} catch {
    Write-Host "❌ Accès aux utilisateurs refusé" -ForegroundColor Red
}

# 4. Test d'accès aux compétences (droit SKILL_MANAGER)
Write-Host "`n4. Test d'accès aux compétences (droit SKILL_MANAGER)..." -ForegroundColor Yellow
try {
    $skills = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers $headers
    Write-Host "✅ Accès aux compétences autorisé ($($skills.Count) compétences)" -ForegroundColor Green
} catch {
    Write-Host "❌ Accès aux compétences refusé" -ForegroundColor Red
}

# 5. Test d'accès aux équipes (droit TEAM_MANAGER)
Write-Host "`n5. Test d'accès aux équipes (droit TEAM_MANAGER)..." -ForegroundColor Yellow
try {
    $teams = Invoke-RestMethod -Uri "http://localhost:8080/api/teams" -Method GET -Headers $headers
    Write-Host "✅ Accès aux équipes autorisé ($($teams.Count) équipes)" -ForegroundColor Green
} catch {
    Write-Host "❌ Accès aux équipes refusé" -ForegroundColor Red
}

# 6. Test d'accès aux jobs (droit JOB_MANAGER)
Write-Host "`n6. Test d'accès aux jobs (droit JOB_MANAGER)..." -ForegroundColor Yellow
try {
    $jobs = Invoke-RestMethod -Uri "http://localhost:8080/api/jobs" -Method GET -Headers $headers
    Write-Host "✅ Accès aux jobs autorisé ($($jobs.Count) jobs)" -ForegroundColor Green
} catch {
    Write-Host "❌ Accès aux jobs refusé" -ForegroundColor Red
}

Write-Host "`n🎉 Test des permissions terminé!" -ForegroundColor Cyan
