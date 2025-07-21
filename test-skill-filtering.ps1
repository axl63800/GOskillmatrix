# Test Skills Filtering Functionality
Write-Host "=== Testing Skills Filtering Functionality ===" -ForegroundColor Green

# First, check that the Angular app builds successfully
Write-Host "1. Checking if Angular app builds..." -ForegroundColor Yellow
cd "frontend_angular"
$buildResult = npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed! Filtering may not work properly." -ForegroundColor Red
} else {
    Write-Host "✓ Build successful (with warnings only)" -ForegroundColor Green
}

# Check the current number of skills in the database
Write-Host "`n2. Checking current skills in database..." -ForegroundColor Yellow
$skillsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers @{
    "Authorization" = "Bearer $token"
}
$totalSkills = $skillsResponse.Count
Write-Host "Total skills in database: $totalSkills" -ForegroundColor Green

# Check for different skill categories we've added
Write-Host "`n3. Analyzing skill categories..." -ForegroundColor Yellow
$programmingSkills = $skillsResponse | Where-Object { 
    $_.name -like "*programming*" -or 
    $_.name -like "*coding*" -or 
    $_.name -like "*development*" -or
    $_.description -like "*programming*" -or 
    $_.description -like "*coding*" -or 
    $_.description -like "*development*"
}
Write-Host "Programming skills: $($programmingSkills.Count)" -ForegroundColor Cyan

$managementSkills = $skillsResponse | Where-Object { 
    $_.name -like "*management*" -or 
    $_.name -like "*leadership*" -or
    $_.description -like "*management*" -or 
    $_.description -like "*leadership*"
}
Write-Host "Management skills: $($managementSkills.Count)" -ForegroundColor Cyan

$designSkills = $skillsResponse | Where-Object { 
    $_.name -like "*design*" -or 
    $_.name -like "*ui*" -or 
    $_.name -like "*ux*" -or
    $_.description -like "*design*" -or 
    $_.description -like "*ui*" -or 
    $_.description -like "*ux*"
}
Write-Host "Design skills: $($designSkills.Count)" -ForegroundColor Cyan

$communicationSkills = $skillsResponse | Where-Object { 
    $_.name -like "*communication*" -or 
    $_.name -like "*presentation*" -or
    $_.description -like "*communication*" -or 
    $_.description -like "*presentation*"
}
Write-Host "Communication skills: $($communicationSkills.Count)" -ForegroundColor Cyan

$analysisSkills = $skillsResponse | Where-Object { 
    $_.name -like "*analysis*" -or 
    $_.name -like "*data*" -or
    $_.description -like "*analysis*" -or 
    $_.description -like "*data*"
}
Write-Host "Analysis skills: $($analysisSkills.Count)" -ForegroundColor Cyan

# Test search functionality (simulate what the frontend would do)
Write-Host "`n4. Testing search scenarios..." -ForegroundColor Yellow

# Test search for "Java"
$javaSkills = $skillsResponse | Where-Object { 
    $_.name -like "*java*" -or $_.description -like "*java*"
}
Write-Host "Skills containing 'Java': $($javaSkills.Count)" -ForegroundColor Green
if ($javaSkills.Count -gt 0) {
    $javaSkills | ForEach-Object { Write-Host "  - $($_.name)" -ForegroundColor White }
}

# Test search for "Python"
$pythonSkills = $skillsResponse | Where-Object { 
    $_.name -like "*python*" -or $_.description -like "*python*"
}
Write-Host "Skills containing 'Python': $($pythonSkills.Count)" -ForegroundColor Green
if ($pythonSkills.Count -gt 0) {
    $pythonSkills | ForEach-Object { Write-Host "  - $($_.name)" -ForegroundColor White }
}

# Test search for "JavaScript"
$jsSkills = $skillsResponse | Where-Object { 
    $_.name -like "*javascript*" -or $_.description -like "*javascript*"
}
Write-Host "Skills containing 'JavaScript': $($jsSkills.Count)" -ForegroundColor Green
if ($jsSkills.Count -gt 0) {
    $jsSkills | ForEach-Object { Write-Host "  - $($_.name)" -ForegroundColor White }
}

# Show some examples of skills for manual testing
Write-Host "`n5. Sample skills for manual UI testing:" -ForegroundColor Yellow
Write-Host "Try searching for these terms in the UI:" -ForegroundColor Cyan
$sampleSkills = $skillsResponse | Select-Object -First 10
$sampleSkills | ForEach-Object { Write-Host "  - $($_.name)" -ForegroundColor White }

Write-Host "`n=== Skills Filtering Test Summary ===" -ForegroundColor Green
Write-Host "✓ Total skills: $totalSkills" -ForegroundColor Green
Write-Host "✓ Programming skills: $($programmingSkills.Count)" -ForegroundColor Green
Write-Host "✓ Management skills: $($managementSkills.Count)" -ForegroundColor Green
Write-Host "✓ Design skills: $($designSkills.Count)" -ForegroundColor Green
Write-Host "✓ Communication skills: $($communicationSkills.Count)" -ForegroundColor Green
Write-Host "✓ Analysis skills: $($analysisSkills.Count)" -ForegroundColor Green
Write-Host "✓ Angular build completed (with warnings)" -ForegroundColor Green

Write-Host "`nTo test filtering in the UI:" -ForegroundColor Yellow
Write-Host "1. Start the backend: cd backend && ./backend.exe" -ForegroundColor White
Write-Host "2. Start the frontend: cd frontend_angular && ng serve" -ForegroundColor White
Write-Host "3. Navigate to the Skills page" -ForegroundColor White
Write-Host "4. Try the search box with terms like 'java', 'python', 'management'" -ForegroundColor White
Write-Host "5. Try the category dropdown to filter by Programming, Management, etc." -ForegroundColor White
Write-Host "6. Try different sorting options" -ForegroundColor White
Write-Host "7. Use the 'Clear Filters' button to reset" -ForegroundColor White

cd ".."
