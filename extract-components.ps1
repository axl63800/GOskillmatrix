# Script PowerShell pour extraire HTML et CSS des composants Angular

Write-Host "=== Extraction automatique HTML/CSS des composants ===" -ForegroundColor Green

# Liste des composants à traiter (sans les 3 déjà traités)
$composantsRestants = @(
    'dashboard\dashboard.component.ts',
    'jobs\jobs.component.ts', 
    'user-profile\user-profile.component.ts',
    'user-management\user-management.component.ts',
    'auth\login.component.ts',
    'auth\register.component.ts',
    'teams\team-detail.component.ts'
)

$baseDir = "c:\BUSDATA\project\skillmatrix\frontend_angular\src\app\features"

foreach ($composant in $composantsRestants) {
    $composantPath = Join-Path $baseDir $composant
    $composantDir = Split-Path $composantPath -Parent
    $composantName = [System.IO.Path]::GetFileNameWithoutExtension($composant)
    
    Write-Host "> Traitement de $composantName..." -ForegroundColor Yellow
    
    if (Test-Path $composantPath) {
        # Vérifie si le composant a un template inline
        $content = Get-Content $composantPath -Raw
        
        if ($content -match "template:\s*\`") {
            Write-Host "  [OK] Template inline detecte - Extraction recommandee" -ForegroundColor Cyan
            
            # Crée les chemins des fichiers HTML et SCSS
            $htmlPath = Join-Path $composantDir "$composantName.html"  
            $scssPath = Join-Path $composantDir "$composantName.scss"
            
            Write-Host "  -> HTML: $htmlPath" -ForegroundColor Gray
            Write-Host "  -> SCSS: $scssPath" -ForegroundColor Gray
        } 
        elseif ($content -match "templateUrl:") {
            Write-Host "  [OK] Deja refactorise (templateUrl present)" -ForegroundColor Green
        }
        else {
            Write-Host "  [WARN] Pas de template trouve" -ForegroundColor Red
        }
    } else {
        Write-Host "  [ERROR] Fichier non trouve: $composantPath" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "=== Resume ===" -ForegroundColor Green
Write-Host "3 composants deja refactorises: Skills, Teams, Skill-Gap" -ForegroundColor Green
Write-Host "7 composants identifies pour extraction automatique" -ForegroundColor Yellow
Write-Host ""
Write-Host "Prochaines etapes:" -ForegroundColor Cyan
Write-Host "1. Extraire le HTML de chaque template inline" -ForegroundColor White
Write-Host "2. Extraire le CSS de chaque styles inline" -ForegroundColor White  
Write-Host "3. Modifier le @Component pour utiliser templateUrl/styleUrls" -ForegroundColor White
Write-Host "4. Tester la compilation" -ForegroundColor White
