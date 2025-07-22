# Script d'extraction automatique des templates et styles

$componentsToExtract = @(
    @{
        Path = "user-profile\user-profile.component.ts"
        Name = "user-profile"
    },
    @{
        Path = "jobs\jobs.component.ts"
        Name = "jobs"
    },
    @{
        Path = "user-management\user-management.component.ts" 
        Name = "user-management"
    },
    @{
        Path = "auth\login.component.ts"
        Name = "login"
    },
    @{
        Path = "auth\register.component.ts"
        Name = "register"
    },
    @{
        Path = "teams\team-detail.component.ts"
        Name = "team-detail"
    }
)

$baseDir = "c:\BUSDATA\project\skillmatrix\frontend_angular\src\app\features"

Write-Host "Debut de l'extraction automatique..." -ForegroundColor Green

foreach ($comp in $componentsToExtract) {
    $fullPath = Join-Path $baseDir $comp.Path
    $componentDir = Split-Path $fullPath -Parent
    $name = $comp.Name
    
    Write-Host "> Extraction de $name..." -ForegroundColor Yellow
    
    if (Test-Path $fullPath) {
        $content = Get-Content $fullPath -Raw
        
        # Extraction du template
        if ($content -match 'template:\s*`([^`]*)`') {
            $templateContent = $matches[1]
            $htmlPath = Join-Path $componentDir "$name.component.html"
            $templateContent | Out-File -FilePath $htmlPath -Encoding UTF8
            Write-Host "  HTML extrait: $htmlPath" -ForegroundColor Green
        }
        
        # Extraction des styles
        if ($content -match 'styles:\s*\[\s*`([^`]*)`\s*\]') {
            $stylesContent = $matches[1]
            $scssPath = Join-Path $componentDir "$name.component.scss"
            $stylesContent | Out-File -FilePath $scssPath -Encoding UTF8
            Write-Host "  SCSS extrait: $scssPath" -ForegroundColor Green
        }
        
        Write-Host "  Composant $name traite avec succes" -ForegroundColor Cyan
    } else {
        Write-Host "  Erreur: Fichier non trouve $fullPath" -ForegroundColor Red
    }
}

Write-Host "Extraction automatique terminee!" -ForegroundColor Green
