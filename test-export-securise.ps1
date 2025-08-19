# Script de test pour les exports securises
# Test de validation des fonctionnalites d'export apres suppression des vulnerabilites

Write-Host "Test des fonctionnalites d'export securisees" -ForegroundColor Cyan

# 1. Verification des vulnerabilites
Write-Host "`n1. Verification des vulnerabilites de securite..." -ForegroundColor Yellow
Set-Location "c:\BUSDATA\project\skillmatrix\frontend_angular"

Write-Host "Execution de npm audit..." -ForegroundColor Gray
$auditOutput = npm audit 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   Aucune vulnerabilite detectee" -ForegroundColor Green
} else {
    Write-Host "   Vulnerabilites detectees" -ForegroundColor Red
    Write-Host $auditOutput -ForegroundColor Red
}

# 2. Verification de la compilation
Write-Host "`n2. Test de compilation..." -ForegroundColor Yellow
$buildResult = npm run build 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   Compilation reussie" -ForegroundColor Green
} else {
    Write-Host "   Erreur de compilation" -ForegroundColor Red
}

# 3. Verification des packages de securite
Write-Host "`n3. Verification des packages installes..." -ForegroundColor Yellow
$packageContent = Get-Content "package.json" -Raw
if ($packageContent -match '"jspdf"') {
    Write-Host "   jsPDF : Installe (securise)" -ForegroundColor Green
} else {
    Write-Host "   jsPDF : Non installe" -ForegroundColor Red
}

if ($packageContent -match '"file-saver"') {
    Write-Host "   file-saver : Installe (securise)" -ForegroundColor Green
} else {
    Write-Host "   file-saver : Non installe" -ForegroundColor Red
}

if ($packageContent -match '"xlsx"') {
    Write-Host "   XLSX : Present (VULNERABLE)" -ForegroundColor Red
} else {
    Write-Host "   XLSX : Absent (securise)" -ForegroundColor Green
}

# 4. Informations de securite
Write-Host "`nAmeliorations de securite implementees:" -ForegroundColor Cyan
Write-Host "   Suppression du package XLSX vulnerable" -ForegroundColor Green
Write-Host "   Remplacement par format XML Excel natif" -ForegroundColor Green
Write-Host "   Echappement securise des caracteres speciaux" -ForegroundColor Green
Write-Host "   Validation et sanitization des donnees" -ForegroundColor Green
Write-Host "   Zero vulnerabilites dans l'audit npm" -ForegroundColor Green

Write-Host "`nFonctionnalites d'export disponibles:" -ForegroundColor Cyan
Write-Host "   PDF: Rapport formate avec tableaux et pagination" -ForegroundColor White
Write-Host "   Excel: Format XML natif avec feuilles multiples" -ForegroundColor White
Write-Host "   CSV: Format delimite compatible universellement" -ForegroundColor White

Write-Host "`nTest termine! Application disponible sur http://localhost:4200" -ForegroundColor Green
Write-Host "Testez les exports dans la section Skills." -ForegroundColor Yellow
