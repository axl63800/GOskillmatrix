# Extraction automatique des templates et styles des composants Angular
Write-Host "Extraction des HTML et CSS des composants restants..." -ForegroundColor Green

$componentsToProcess = @(
    "user-management",
    "team-detail", 
    "register",
    "login"
)

foreach ($component in $componentsToProcess) {
    Write-Host "Traitement de $component..." -ForegroundColor Yellow
    
    # Déterminer le chemin du composant
    $componentPath = ""
    if ($component -eq "user-management") {
        $componentPath = "src/app/features/user-management/$component.component.ts"
    } elseif ($component -eq "team-detail") {
        $componentPath = "src/app/features/teams/$component.component.ts"
    } elseif ($component -eq "register" -or $component -eq "login") {
        $componentPath = "src/app/features/auth/$component.component.ts"
    }
    
    Write-Host "Chemin du composant: $componentPath" -ForegroundColor Cyan
    
    if (Test-Path $componentPath) {
        Write-Host "Fichier trouvé: $componentPath" -ForegroundColor Green
    } else {
        Write-Host "Fichier non trouvé: $componentPath" -ForegroundColor Red
    }
}

Write-Host "Script d'extraction prêt. Exécutez manuellement l'extraction pour chaque composant." -ForegroundColor Green
