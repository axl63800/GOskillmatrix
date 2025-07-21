# Script de test complet pour les permissions dynamiques

Write-Host "🔧 Test complet des permissions dynamiques" -ForegroundColor Cyan

# Fonction pour afficher l'état des permissions d'un utilisateur
function Test-UserPermissions {
    param(
        [string]$Email,
        [string]$Password,
        [string]$TestName
    )
    
    Write-Host "`n=== $TestName ===" -ForegroundColor Yellow
    
    try {
        # Connexion
        $loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Headers @{"Content-Type"="application/json"} -Body "{`"email`":`"$Email`",`"password`":`"$Password`"}"
        $token = $loginResponse.token
        $headers = @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        }
        
        # Informations utilisateur
        $userInfo = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/me" -Method GET -Headers $headers
        Write-Host "👤 Utilisateur: $($userInfo.email)" -ForegroundColor White
        Write-Host "📋 Rôles: $($userInfo.roles -join ', ')" -ForegroundColor White
        
        # Test des accès
        $permissions = @{}
        
        # Test utilisateurs (ADMIN)
        try {
            $users = Invoke-RestMethod -Uri "http://localhost:8080/api/users" -Method GET -Headers $headers
            $permissions.Users = "✅ OUI ($($users.Count))"
        } catch {
            $permissions.Users = "❌ NON"
        }
        
        # Test compétences (SKILL_MANAGER)
        try {
            $skills = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers $headers
            $permissions.Skills = "✅ OUI ($($skills.Count))"
        } catch {
            $permissions.Skills = "❌ NON"
        }
        
        # Test équipes (TEAM_MANAGER)
        try {
            $teams = Invoke-RestMethod -Uri "http://localhost:8080/api/teams" -Method GET -Headers $headers
            $permissions.Teams = "✅ OUI ($($teams.Count))"
        } catch {
            $permissions.Teams = "❌ NON"
        }
        
        # Test jobs (JOB_MANAGER)
        try {
            $jobs = Invoke-RestMethod -Uri "http://localhost:8080/api/jobs" -Method GET -Headers $headers
            $permissions.Jobs = "✅ OUI ($($jobs.Count))"
        } catch {
            $permissions.Jobs = "❌ NON"
        }
        
        Write-Host "🔐 Permissions actuelles:" -ForegroundColor Green
        Write-Host "   • Utilisateurs: $($permissions.Users)" -ForegroundColor White
        Write-Host "   • Compétences: $($permissions.Skills)" -ForegroundColor White
        Write-Host "   • Équipes: $($permissions.Teams)" -ForegroundColor White
        Write-Host "   • Jobs: $($permissions.Jobs)" -ForegroundColor White
        
        return $userInfo
        
    } catch {
        Write-Host "❌ Erreur de connexion: $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

# Fonction pour promouvoir un utilisateur
function Promote-User {
    param([string]$Email)
    
    Write-Host "`n🚀 Promotion de l'utilisateur $Email..." -ForegroundColor Magenta
    
    try {
        $promoteResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/promote/$Email" -Method POST
        Write-Host "✅ Promotion réussie!" -ForegroundColor Green
        Write-Host "📋 Nouveaux rôles: $($promoteResponse.roles -join ', ')" -ForegroundColor White
        return $true
    } catch {
        Write-Host "❌ Erreur de promotion: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

# === DÉBUT DU TEST ===

# REMARQUE: Remplacez ces valeurs par vos données de test
$testUserEmail = "test@exemple.com"
$testUserPassword = "password123"
$adminEmail = "admin@exemple.com"
$adminPassword = "admin123"

Write-Host "📝 Instructions de test:" -ForegroundColor Cyan
Write-Host "1. Modifiez les variables `$testUserEmail et `$adminEmail dans ce script" -ForegroundColor Yellow
Write-Host "2. Créez ces utilisateurs dans l'application Angular" -ForegroundColor Yellow
Write-Host "3. Exécutez ce script pour voir l'évolution des permissions" -ForegroundColor Yellow

# Test 1: Utilisateur normal avant promotion
Write-Host "`n🎯 PHASE 1: Test utilisateur normal" -ForegroundColor Cyan
$userBefore = Test-UserPermissions -Email $testUserEmail -Password $testUserPassword -TestName "AVANT PROMOTION"

if ($userBefore -eq $null) {
    Write-Host "`n⚠️  Impossible de tester - utilisateur non trouvé." -ForegroundColor Yellow
    Write-Host "Créez d'abord l'utilisateur $testUserEmail dans l'interface Angular." -ForegroundColor Yellow
    return
}

# Test 2: Promotion
Write-Host "`n🎯 PHASE 2: Promotion de l'utilisateur" -ForegroundColor Cyan
$promoted = Promote-User -Email $testUserEmail

if (-not $promoted) {
    Write-Host "`n⚠️  Promotion échouée - arrêt du test." -ForegroundColor Yellow
    return
}

# Test 3: Utilisateur après promotion
Write-Host "`n🎯 PHASE 3: Test après promotion" -ForegroundColor Cyan
Start-Sleep -Seconds 2  # Attendre que la promotion soit prise en compte
$userAfter = Test-UserPermissions -Email $testUserEmail -Password $testUserPassword -TestName "APRÈS PROMOTION"

# Comparaison
Write-Host "`n📊 RÉSUMÉ DES CHANGEMENTS:" -ForegroundColor Cyan
Write-Host "════════════════════════════════════" -ForegroundColor Gray

$beforeRoles = $userBefore.roles -join ', '
$afterRoles = $userAfter.roles -join ', '

Write-Host "Rôles AVANT: $beforeRoles" -ForegroundColor Red
Write-Host "Rôles APRÈS: $afterRoles" -ForegroundColor Green

Write-Host "`n🎉 Test terminé!" -ForegroundColor Cyan
Write-Host "`n💡 Maintenant:" -ForegroundColor Yellow
Write-Host "   1. Connectez-vous à http://localhost:4200 avec $testUserEmail" -ForegroundColor White
Write-Host "   2. Vérifiez que tous les menus sont maintenant visibles" -ForegroundColor White
Write-Host "   3. Observez le composant de debug en haut à droite" -ForegroundColor White
