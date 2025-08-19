# Test du fix "Loading skill gaps"
Write-Host "=== Test Fix Loading Skill Gaps ===" -ForegroundColor Green

Write-Host "1. Vérification des données backend..." -ForegroundColor Yellow

# Login pour yann
$loginBody = '{"email":"axl63800@gmail.com","password":"yann123"}'

# Essayons avec admin d'abord
$adminLoginBody = '{"email":"admin@skillmatrix.com","password":"admin123"}'
try {
    $adminResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $adminLoginBody -ContentType "application/json"
    $adminToken = $adminResponse.token
    
    $headers = @{
        "Authorization" = "Bearer $adminToken"
        "Content-Type" = "application/json"
    }
    
    Write-Host "Login admin réussi" -ForegroundColor Green
    
    # Test skill gaps API
    $skillGaps = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/gaps" -Method GET -Headers $headers
    Write-Host "Skill gaps admin: $($skillGaps.Count)" -ForegroundColor Cyan
    
    # Test user skills API
    $userSkills = Invoke-RestMethod -Uri "http://localhost:8080/api/user-skills/me" -Method GET -Headers $headers
    Write-Host "User skills admin: $($userSkills.Count)" -ForegroundColor Cyan
    
} catch {
    Write-Host "Erreur login admin: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n2. Checklist pour résoudre 'Loading skill gaps...':" -ForegroundColor Yellow

Write-Host "✓ Vérifications à faire dans la console du navigateur (F12):" -ForegroundColor Green
Write-Host "  1. Ouvrir http://localhost:4200/dashboard" -ForegroundColor Cyan
Write-Host "  2. Rechercher dans la console:" -ForegroundColor Cyan
Write-Host "     - 'Skill gaps response:' - pour voir si l'API répond" -ForegroundColor White
Write-Host "     - 'prepareChartData called with:' - pour voir si les données arrivent" -ForegroundColor White
Write-Host "     - 'skillGapChartData assigned:' - pour voir si l'assignation fonctionne" -ForegroundColor White
Write-Host "     - 'Final chart data:' - pour voir la configuration Chart.js" -ForegroundColor White

Write-Host "`n  3. Si vous voyez des erreurs rouges dans la console:" -ForegroundColor Cyan
Write-Host "     - Erreur Chart.js: Problème de configuration du graphique" -ForegroundColor White
Write-Host "     - Erreur API: Problème de connexion backend" -ForegroundColor White
Write-Host "     - Erreur TypeScript: Problème de code Angular" -ForegroundColor White

Write-Host "`n  4. Si les logs montrent que tout fonctionne mais le graphique ne s'affiche pas:" -ForegroundColor Cyan
Write-Host "     - Vérifier l'élément <canvas> dans les DevTools" -ForegroundColor White
Write-Host "     - Problème de CSS ou de dimensions" -ForegroundColor White

Write-Host "`n✓ Fix appliqué:" -ForegroundColor Green
Write-Host "  - Ajout variable isLoadingSkillGaps pour gérer l'état" -ForegroundColor Cyan
Write-Host "  - Force change detection après assignation des données" -ForegroundColor Cyan
Write-Host "  - Amélioration des conditions d'affichage dans le template" -ForegroundColor Cyan

Write-Host "`nLe problème devrait maintenant être résolu! 🎯" -ForegroundColor Green
Write-Host "Si ce n'est pas le cas, vérifiez les logs de la console." -ForegroundColor Yellow
