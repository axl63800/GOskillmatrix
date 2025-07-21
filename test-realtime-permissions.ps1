# Test des permissions en temps réel après promotion

Write-Host "🔄 Test de mise à jour des permissions en temps réel" -ForegroundColor Cyan

# 1. Connexion d'un utilisateur normal
Write-Host "`n1. Connexion avec un utilisateur normal..." -ForegroundColor Yellow
# REMARQUE: Remplacez par vos identifiants de test
$loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Headers @{"Content-Type"="application/json"} -Body '{"email":"test@exemple.com","password":"password123"}'
$token = $loginResponse.token
Write-Host "✅ Connexion réussie" -ForegroundColor Green

# 2. Vérification des permissions initiales
Write-Host "`n2. Vérification des permissions initiales..." -ForegroundColor Yellow
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}
$userInfo = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/me" -Method GET -Headers $headers
Write-Host "📋 Rôles actuels: $($userInfo.roles -join ', ')" -ForegroundColor White

# 3. Test d'accès aux fonctionnalités (doit échouer pour un utilisateur normal)
Write-Host "`n3. Test d'accès initial aux fonctionnalités..." -ForegroundColor Yellow

# Test utilisateurs (ADMIN seulement)
try {
    $users = Invoke-RestMethod -Uri "http://localhost:8080/api/users" -Method GET -Headers $headers
    Write-Host "✅ Accès aux utilisateurs: OUI ($($users.Count) utilisateurs)" -ForegroundColor Green
} catch {
    Write-Host "❌ Accès aux utilisateurs: NON" -ForegroundColor Red
}

# Test compétences (SKILL_MANAGER)
try {
    $skills = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers $headers
    Write-Host "✅ Accès aux compétences: OUI ($($skills.Count) compétences)" -ForegroundColor Green
} catch {
    Write-Host "❌ Accès aux compétences: NON" -ForegroundColor Red
}

# Test équipes (TEAM_MANAGER)
try {
    $teams = Invoke-RestMethod -Uri "http://localhost:8080/api/teams" -Method GET -Headers $headers
    Write-Host "✅ Accès aux équipes: OUI ($($teams.Count) équipes)" -ForegroundColor Green
} catch {
    Write-Host "❌ Accès aux équipes: NON" -ForegroundColor Red
}

Write-Host "`n⏸️  PROMOTION EN COURS..." -ForegroundColor Magenta
Write-Host "Utilisez l'interface Angular pour promouvoir l'utilisateur et voir les changements de permissions en temps réel!" -ForegroundColor Yellow
Write-Host "`nℹ️  Frontend Angular: http://localhost:4200" -ForegroundColor Cyan
Write-Host "ℹ️  Connectez-vous avec l'administrateur et promouvez l'utilisateur test@exemple.com" -ForegroundColor Cyan

Write-Host "`n🎯 Points à vérifier dans l'interface Angular:" -ForegroundColor Yellow
Write-Host "   1. Les menus se mettent à jour dynamiquement après promotion" -ForegroundColor White
Write-Host "   2. L'utilisateur voit tous les nouveaux boutons et fonctionnalités" -ForegroundColor White
Write-Host "   3. Les permissions sont actualisées sans reconnexion" -ForegroundColor White
