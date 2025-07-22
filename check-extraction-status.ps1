Write-Host "Extraction finale des derniers composants Angular..." -ForegroundColor Green

# Compteur des templates restants
$templatesFound = 0

# Vérifier combien de templates restent
$files = Get-ChildItem -Path "frontend_angular\src\app\features" -Filter "*.ts" -Recurse
foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    if ($content -match "template: \`") {
        $templatesFound++
        Write-Host "Template trouvé dans: $($file.FullName)" -ForegroundColor Yellow
    }
}

# Vérifier aussi le composant app
$appFile = "frontend_angular\src\app\app.component.ts"
if (Test-Path $appFile) {
    $content = Get-Content $appFile -Raw
    if ($content -match "template: \`") {
        $templatesFound++
        Write-Host "Template trouvé dans: $appFile" -ForegroundColor Yellow
    }
}

Write-Host "Nombre total de templates inline restants: $templatesFound" -ForegroundColor Cyan

if ($templatesFound -eq 0) {
    Write-Host "✅ Tous les composants ont été externalisés !" -ForegroundColor Green
} else {
    Write-Host "⚠️  Il reste $templatesFound composants à externaliser" -ForegroundColor Yellow
}

# Résumé de l'état actuel
Write-Host "`n=== RÉSUMÉ DE L'EXTRACTION ===" -ForegroundColor Magenta
$extractedComponents = @(
    "skills.component",
    "teams.component", 
    "skill-gap.component",
    "dashboard.component",
    "user-profile.component",
    "jobs.component",
    "user-management.component"
)

Write-Host "✅ Composants externalisés ($($extractedComponents.Count)):" -ForegroundColor Green
foreach ($comp in $extractedComponents) {
    Write-Host "   - $comp" -ForegroundColor Green
}

$remainingComponents = @(
    "team-detail.component",
    "register.component",
    "login.component",
    "app.component"
)

Write-Host "`n⏳ Composants restants ($($remainingComponents.Count)):" -ForegroundColor Yellow
foreach ($comp in $remainingComponents) {
    Write-Host "   - $comp" -ForegroundColor Yellow
}

Write-Host "`n🎯 Prêt pour la phase finale d'extraction !" -ForegroundColor Green
