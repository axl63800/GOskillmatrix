# Script PowerShell pour analyser les composants Angular

Write-Host "Analyse des composants Angular..." -ForegroundColor Green

$baseDir = "c:\BUSDATA\project\skillmatrix\frontend_angular\src\app\features"

# Liste des composants à analyser
$components = @(
    'dashboard\dashboard.component.ts',
    'jobs\jobs.component.ts', 
    'user-profile\user-profile.component.ts',
    'user-management\user-management.component.ts',
    'auth\login.component.ts',
    'auth\register.component.ts',
    'teams\team-detail.component.ts'
)

foreach ($comp in $components) {
    $fullPath = Join-Path $baseDir $comp
    $name = [System.IO.Path]::GetFileNameWithoutExtension($comp)
    
    Write-Host "Composant: $name" -ForegroundColor Yellow
    
    if (Test-Path $fullPath) {
        $content = Get-Content $fullPath -Raw
        
        if ($content -match 'template:\s*`') {
            Write-Host "  Template inline detecte" -ForegroundColor Cyan
        } elseif ($content -match 'templateUrl:') {
            Write-Host "  Deja refactorise" -ForegroundColor Green
        } else {
            Write-Host "  Pas de template trouve" -ForegroundColor Red
        }
        
        if ($content -match 'styles:\s*\[') {
            Write-Host "  Styles inline detecte" -ForegroundColor Cyan
        } elseif ($content -match 'styleUrls:') {
            Write-Host "  Styles deja refactorises" -ForegroundColor Green
        }
    } else {
        Write-Host "  Fichier non trouve" -ForegroundColor Red
    }
    Write-Host ""
}

Write-Host "Analyse terminee." -ForegroundColor Green
