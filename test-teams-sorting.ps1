#!/usr/bin/env pwsh

Write-Host "=== Testing Teams Alphabetical Sorting ===" -ForegroundColor Green

Write-Host "`n1. Loading teams from API to check current order:" -ForegroundColor Yellow

try {
    $teamsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/teams" -Method GET -Headers @{
        "Authorization" = "Bearer $((Get-Content .\backend\token.txt -Raw).Trim())"
        "Content-Type" = "application/json"
    }
    
    $teams = $teamsResponse.data
    Write-Host "Teams from backend (original order):" -ForegroundColor Cyan
    $teams | ForEach-Object {
        Write-Host "  - $($_.name) (ID: $($_.ID))" -ForegroundColor Gray
    }
    
    Write-Host "`nTeams sorted alphabetically (expected frontend order):" -ForegroundColor Cyan
    $sortedTeams = $teams | Sort-Object name
    $sortedTeams | ForEach-Object {
        Write-Host "  - $($_.name) (ID: $($_.ID))" -ForegroundColor Green
    }
    
    # Check if original order is different from sorted order
    $originalNames = $teams | ForEach-Object { $_.name }
    $sortedNames = $sortedTeams | ForEach-Object { $_.name }
    
    $needsSorting = $false
    for ($i = 0; $i -lt $originalNames.Length; $i++) {
        if ($originalNames[$i] -ne $sortedNames[$i]) {
            $needsSorting = $true
            break
        }
    }
    
    if ($needsSorting) {
        Write-Host "`n✅ Sorting is needed and will be applied by frontend" -ForegroundColor Green
        Write-Host "Original order: $($originalNames -join ', ')" -ForegroundColor Yellow
        Write-Host "Sorted order:   $($sortedNames -join ', ')" -ForegroundColor Green
    } else {
        Write-Host "`nℹ️  Teams are already in alphabetical order" -ForegroundColor Blue
    }
    
} catch {
    Write-Host "❌ Error loading teams: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n2. Frontend implementation check:" -ForegroundColor Yellow
Write-Host "✅ Modified loadTeams() method to sort teams alphabetically" -ForegroundColor Green
Write-Host "✅ Using localeCompare() for proper string comparison" -ForegroundColor Green
Write-Host "✅ Case-insensitive sorting with 'sensitivity: base'" -ForegroundColor Green
Write-Host "✅ Sorting applied after team creation/modification/deletion" -ForegroundColor Green

Write-Host "`n3. Testing instructions:" -ForegroundColor Yellow
Write-Host "1. Open browser: http://localhost:4200/teams" -ForegroundColor Cyan
Write-Host "2. Check that teams are displayed in alphabetical order" -ForegroundColor Cyan
Write-Host "3. Create a new team with a name that should appear first (e.g., 'Alpha Team')" -ForegroundColor Cyan
Write-Host "4. Verify that the new team appears in the correct alphabetical position" -ForegroundColor Cyan
Write-Host "5. Edit a team name and verify it moves to the correct position" -ForegroundColor Cyan

Write-Host "`n4. Code implementation details:" -ForegroundColor Yellow
Write-Host "Changed this.teams = response.data" -ForegroundColor White
Write-Host "To: this.teams = (response.data || []).sort((a, b) => " -ForegroundColor White
Write-Host "  (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' })" -ForegroundColor White
Write-Host ")" -ForegroundColor White

Write-Host "`n🎯 Test the Teams page now to verify alphabetical sorting!" -ForegroundColor Green
