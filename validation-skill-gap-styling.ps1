# Script de validation finale de l'uniformisation esthétique
# Vérifie que la page Skill Gap Analysis est maintenant cohérente avec les autres pages

Write-Host "=== Validation finale de l'esthétique Skill Gap Analysis ===" -ForegroundColor Cyan
Write-Host ""

# Variables de validation
$validationPassed = $true
$errors = @()
$successes = @()

Write-Host "1. Vérification du fichier skill-gap.component.ts..." -ForegroundColor Yellow

# Vérifier que le fichier existe
$skillGapFile = "c:\BUSDATA\project\skillmatrix\frontend_angular\src\app\features\skill-gap\skill-gap.component.ts"
if (-not (Test-Path $skillGapFile)) {
    $errors += "❌ Fichier skill-gap.component.ts non trouvé"
    $validationPassed = $false
} else {
    $successes += "✅ Fichier skill-gap.component.ts trouvé"
}

# Lire le contenu du fichier
$content = Get-Content $skillGapFile -Raw

Write-Host ""
Write-Host "2. Vérification de la structure du header..." -ForegroundColor Yellow

# Vérifier la présence des éléments de header cohérents
$headerChecks = @{
    "header-content" = $content.Contains("header-content")
    "title-section" = $content.Contains("title-section") 
    "header-icon" = $content.Contains("header-icon")
    "gap-count-badge" = $content.Contains("gap-count-badge")
    "refresh-button" = $content.Contains("refresh-button")
}

foreach ($check in $headerChecks.GetEnumerator()) {
    if ($check.Value) {
        $successes += "✅ $($check.Key) présent dans le template"
    } else {
        $errors += "❌ $($check.Key) manquant dans le template"
        $validationPassed = $false
    }
}

Write-Host ""
Write-Host "3. Vérification des icônes Font Awesome..." -ForegroundColor Yellow

# Vérifier que les icônes Material ont été remplacées par Font Awesome
$iconChecks = @{
    "fas fa-chart-line" = $content.Contains("fas fa-chart-line")
    "fas fa-sync-alt" = $content.Contains("fas fa-sync-alt")
    "fas fa-exclamation-triangle" = $content.Contains("fas fa-exclamation-triangle")
    "fas fa-brain" = $content.Contains("fas fa-brain")
    "fas fa-users" = $content.Contains("fas fa-users")
}

foreach ($check in $iconChecks.GetEnumerator()) {
    if ($check.Value) {
        $successes += "✅ Icône $($check.Key) présente"
    } else {
        $errors += "❌ Icône $($check.Key) manquante"
        $validationPassed = $false
    }
}

# Vérifier qu'il n'y a plus d'icônes Material
if ($content.Contains("mat-icon")) {
    $errors += "❌ Des icônes Material (mat-icon) sont encore présentes"
    $validationPassed = $false
} else {
    $successes += "✅ Toutes les icônes Material ont été supprimées"
}

Write-Host ""
Write-Host "4. Vérification des imports..." -ForegroundColor Yellow

# Vérifier que MatIconModule a été retiré des imports
if ($content.Contains("MatIconModule")) {
    $errors += "❌ MatIconModule encore présent dans les imports"
    $validationPassed = $false
} else {
    $successes += "✅ MatIconModule retiré des imports"
}

Write-Host ""
Write-Host "5. Vérification des styles cohérents..." -ForegroundColor Yellow

# Vérifier la présence des styles cohérents
$styleChecks = @{
    "background.*rgba.*255.*255.*255.*0\.95" = $content -match "background.*rgba.*255.*255.*255.*0\.95"
    "backdrop-filter.*blur" = $content.Contains("backdrop-filter: blur")
    "border-radius.*16px" = $content.Contains("border-radius: 16px")
    "box-shadow.*0 8px 32px" = $content -match "box-shadow.*0 8px 32px"
}

foreach ($check in $styleChecks.GetEnumerator()) {
    if ($check.Value) {
        $successes += "✅ Style cohérent détecté: $($check.Key)"
    } else {
        $errors += "❌ Style cohérent manquant: $($check.Key)"
        $validationPassed = $false
    }
}

Write-Host ""
Write-Host "6. Résumé de la validation..." -ForegroundColor Yellow
Write-Host ""

# Afficher les succès
if ($successes.Count -gt 0) {
    Write-Host "SUCCÈS:" -ForegroundColor Green
    foreach ($success in $successes) {
        Write-Host "  $success" -ForegroundColor Green
    }
    Write-Host ""
}

# Afficher les erreurs
if ($errors.Count -gt 0) {
    Write-Host "ERREURS:" -ForegroundColor Red
    foreach ($errorMsg in $errors) {
        Write-Host "  $errorMsg" -ForegroundColor Red
    }
    Write-Host ""
}

# Résultat final
if ($validationPassed) {
    Write-Host "🎉 VALIDATION RÉUSSIE!" -ForegroundColor Green
    Write-Host ""
    Write-Host "La page Skill Gap Analysis a été mise à jour avec succès pour correspondre" -ForegroundColor Green
    Write-Host "à l'esthétique des autres pages de l'application." -ForegroundColor Green
    Write-Host ""
    Write-Host "Changements appliqués:" -ForegroundColor Cyan
    Write-Host "• Header avec arrière-plan blanc transparent" -ForegroundColor White
    Write-Host "• Structure title-section avec icône et badge" -ForegroundColor White
    Write-Host "• Remplacement des icônes Material par Font Awesome" -ForegroundColor White
    Write-Host "• Styles de boutons harmonisés" -ForegroundColor White
    Write-Host "• Cohérence visuelle avec les autres pages" -ForegroundColor White
} else {
    Write-Host "❌ VALIDATION ÉCHOUÉE!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Des corrections supplémentaires sont nécessaires." -ForegroundColor Red
}

Write-Host ""
Write-Host "=== Fin de la validation ===" -ForegroundColor Cyan
