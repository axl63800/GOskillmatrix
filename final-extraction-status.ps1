# Script pour terminer l'extraction des templates Angular
Write-Host "Finalisation de l'extraction des templates Angular..." -ForegroundColor Green

$components = @(
    @{name="app"; path="src/app/app.component.ts"; folder="src/app"},
    @{name="login"; path="src/app/features/auth/login.component.ts"; folder="src/app/features/auth"},
    @{name="register"; path="src/app/features/auth/register.component.ts"; folder="src/app/features/auth"}
)

Write-Host "Composants restants a traiter:" -ForegroundColor Yellow
foreach ($comp in $components) {
    Write-Host "  - $($comp.name) ($($comp.path))" -ForegroundColor Cyan
}

# Verification que tous les fichiers existent
$allExist = $true
foreach ($comp in $components) {
    $fullPath = "frontend_angular/$($comp.path)"
    if (Test-Path $fullPath) {
        Write-Host "✅ $($comp.name)" -ForegroundColor Green
    } else {
        Write-Host "❌ $($comp.name) - File not found: $fullPath" -ForegroundColor Red
        $allExist = $false
    }
}

if ($allExist) {
    Write-Host "`n🎯 Tous les fichiers sont présents. Prêt pour l'extraction finale !" -ForegroundColor Green
} else {
    Write-Host "`n⚠️ Certains fichiers sont manquants." -ForegroundColor Red
}

# Afficher le résumé des extractions déjà effectuées
Write-Host "`n=== COMPOSANTS DÉJÀ EXTERNALISÉS ===" -ForegroundColor Magenta
$completed = @(
    "skills.component",
    "teams.component", 
    "skill-gap.component",
    "dashboard.component",
    "user-profile.component",
    "jobs.component",
    "user-management.component",
    "team-detail.component"
)

Write-Host "✅ Extraction terminée pour $($completed.Count) composants:" -ForegroundColor Green
foreach ($comp in $completed) {
    Write-Host "   $comp" -ForegroundColor Green
}

Write-Host "`n⏳ Extraction en cours pour 3 composants restants..." -ForegroundColor Yellow
