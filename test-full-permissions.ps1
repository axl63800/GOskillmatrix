# Test complet des permissions et de la visibilité du menu
Write-Host "=== Test complet des permissions et de la visibilité du menu ===" -ForegroundColor Green

# Configuration
$backend_url = "http://localhost:8080"
$frontend_url = "http://localhost:4200"

Write-Host "`n1. Test de l'API backend..." -ForegroundColor Yellow

# Test de connexion utilisateur normal
$login_response = Invoke-RestMethod -Uri "$backend_url/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"user@test.com","password":"password123"}'
if ($login_response.token) {
    Write-Host "✓ Connexion utilisateur normal réussie" -ForegroundColor Green
    
    # Test des permissions utilisateur
    $headers = @{ "Authorization" = "Bearer $($login_response.token)" }
    
    try {
        $user_profile = Invoke-RestMethod -Uri "$backend_url/api/auth/me" -Method GET -Headers $headers
        Write-Host "✓ Profil utilisateur accessible" -ForegroundColor Green
        Write-Host "  Rôles: $($user_profile.roles -join ', ')" -ForegroundColor Cyan
        
        # Test d'accès admin (doit échouer)
        try {
            $users = Invoke-RestMethod -Uri "$backend_url/api/users" -Method GET -Headers $headers
            Write-Host "⚠ L'utilisateur normal peut accéder à la liste des utilisateurs (problème)" -ForegroundColor Red
        } catch {
            Write-Host "✓ L'utilisateur normal ne peut pas accéder à la liste des utilisateurs" -ForegroundColor Green
        }
        
    } catch {
        Write-Host "✗ Erreur lors de l'accès au profil utilisateur" -ForegroundColor Red
    }
} else {
    Write-Host "✗ Échec de la connexion utilisateur" -ForegroundColor Red
}

Write-Host "`n2. Test de promotion admin..." -ForegroundColor Yellow

# Test de connexion admin
$admin_login = Invoke-RestMethod -Uri "$backend_url/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"admin@test.com","password":"admin123"}'
if ($admin_login.token) {
    Write-Host "✓ Connexion admin réussie" -ForegroundColor Green
    
    $admin_headers = @{ "Authorization" = "Bearer $($admin_login.token)" }
    
    # Obtenir l'ID de l'utilisateur à promouvoir
    try {
        $users = Invoke-RestMethod -Uri "$backend_url/api/users" -Method GET -Headers $admin_headers
        $target_user = $users | Where-Object { $_.email -eq "user@test.com" }
        
        if ($target_user) {
            Write-Host "✓ Utilisateur cible trouvé: ID $($target_user.id)" -ForegroundColor Green
            
            # Promouvoir l'utilisateur
            try {
                $promote_response = Invoke-RestMethod -Uri "$backend_url/api/auth/promote/user@test.com" -Method POST -Headers $admin_headers
                Write-Host "✓ Promotion réussie" -ForegroundColor Green
                Write-Host "  Nouveaux rôles: $($promote_response.roles -join ', ')" -ForegroundColor Cyan
                
                # Vérifier que tous les rôles sont attribués
                $expected_roles = @("USER", "ADMIN", "SKILL_MANAGER", "TEAM_MANAGER", "JOB_MANAGER")
                $missing_roles = $expected_roles | Where-Object { $_ -notin $promote_response.roles }
                
                if ($missing_roles.Count -eq 0) {
                    Write-Host "✓ Tous les rôles ont été attribués correctement" -ForegroundColor Green
                } else {
                    Write-Host "⚠ Rôles manquants: $($missing_roles -join ', ')" -ForegroundColor Red
                }
                
            } catch {
                Write-Host "✗ Erreur lors de la promotion: $($_.Exception.Message)" -ForegroundColor Red
            }
        } else {
            Write-Host "✗ Utilisateur cible non trouvé" -ForegroundColor Red
        }
    } catch {
        Write-Host "✗ Erreur lors de la récupération des utilisateurs: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    Write-Host "✗ Échec de la connexion admin" -ForegroundColor Red
}

Write-Host "`n3. Instructions pour le test frontend..." -ForegroundColor Yellow
Write-Host "Ouvrez votre navigateur sur: $frontend_url" -ForegroundColor Cyan
Write-Host "Suivez ces étapes:" -ForegroundColor White
Write-Host "1. Connectez-vous avec user@test.com / password123" -ForegroundColor Gray
Write-Host "2. Vérifiez que seuls les menus autorisés sont visibles" -ForegroundColor Gray
Write-Host "3. Ouvrez la console développeur (F12) pour voir les logs de permissions" -ForegroundColor Gray
Write-Host "4. Actualisez la page pour vérifier la persistance des permissions" -ForegroundColor Gray
Write-Host "5. Déconnectez-vous et reconnectez-vous pour voir les changements" -ForegroundColor Gray

Write-Host "`n4. Vérification des fichiers de configuration..." -ForegroundColor Yellow

# Vérifier que les services sont démarrés
$backend_running = $false
$frontend_running = $false

try {
    $response = Invoke-WebRequest -Uri "$backend_url/api/auth/me" -Method GET -TimeoutSec 5 -Headers @{"Authorization"="Bearer $($admin_login.token)"}
    if ($response.StatusCode -eq 200) {
        $backend_running = $true
        Write-Host "✓ Backend démarré sur port 8080" -ForegroundColor Green
    }
} catch {
    Write-Host "✗ Backend non accessible sur port 8080" -ForegroundColor Red
}

try {
    $response = Invoke-WebRequest -Uri $frontend_url -Method GET -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        $frontend_running = $true
        Write-Host "✓ Frontend démarré sur port 4200" -ForegroundColor Green
    }
} catch {
    Write-Host "✗ Frontend non accessible sur port 4200" -ForegroundColor Red
}

Write-Host "`n=== Résumé ===" -ForegroundColor Green
Write-Host "Backend: $(if($backend_running){'✓ OK'}else{'✗ KO'})" -ForegroundColor $(if($backend_running){'Green'}else{'Red'})
Write-Host "Frontend: $(if($frontend_running){'✓ OK'}else{'✗ KO'})" -ForegroundColor $(if($frontend_running){'Green'}else{'Red'})
Write-Host "`nPour plus de détails, consultez les guides dans le dossier docs/" -ForegroundColor Cyan
Write-Host "- docs/fix-menu-permissions.md" -ForegroundColor Gray
Write-Host "- docs/error-resolution-guide.md" -ForegroundColor Gray
Write-Host "- docs/test-permissions-guide.md" -ForegroundColor Gray
