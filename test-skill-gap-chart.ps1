#!/usr/bin/env pwsh

Write-Host "=== Testing Skill Gap Overview by Team Chart ===" -ForegroundColor Green

# First, let's test individual team skill gaps
Write-Host "`n1. Testing individual team skill gaps:" -ForegroundColor Yellow

try {
    $teamsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/teams" -Method GET -Headers @{
        "Authorization" = "Bearer $((Get-Content .\backend\token.txt -Raw).Trim())"
        "Content-Type" = "application/json"
    }
    
    $teams = $teamsResponse.data
    Write-Host "Found $($teams.Count) teams" -ForegroundColor Cyan
    
    foreach ($team in $teams | Select-Object -First 3) {
        Write-Host "`nTeam: $($team.name) (ID: $($team.ID))" -ForegroundColor White
        
        try {
            $skillGapsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/teams/$($team.ID)/skill-gaps" -Method GET -Headers @{
                "Authorization" = "Bearer $((Get-Content .\backend\token.txt -Raw).Trim())"
                "Content-Type" = "application/json"
            }
            
            if ($skillGapsResponse -and $skillGapsResponse.Count -gt 0) {
                Write-Host "  - Found $($skillGapsResponse.Count) skill gaps:" -ForegroundColor Green
                foreach ($gap in $skillGapsResponse | Select-Object -First 2) {
                    $status = if ($gap.gap -eq 0) { "✅ COVERED" } else { "❌ GAP: $($gap.gap)" }
                    Write-Host "    * $($gap.skillName): Level $($gap.required) ($($gap.currentCount)/$($gap.requiredCount)) $status" -ForegroundColor Gray
                }
                if ($skillGapsResponse.Count -gt 2) {
                    Write-Host "    * ... and $($skillGapsResponse.Count - 2) more" -ForegroundColor Gray
                }
            } else {
                Write-Host "  - No skill gaps defined" -ForegroundColor Gray
            }
        } catch {
            Write-Host "  - Error: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    
} catch {
    Write-Host "❌ Error loading teams: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n2. Testing Skill Gap page functionality:" -ForegroundColor Yellow
Write-Host "Open the browser and navigate to: http://localhost:4200/skill-gap" -ForegroundColor Cyan
Write-Host "Expected behavior:" -ForegroundColor White
Write-Host "  ✅ Summary cards show total gaps, unique skills, and affected teams" -ForegroundColor Green
Write-Host "  ✅ Chart displays 'Skill Gap Overview by Team' with bars for each team" -ForegroundColor Green
Write-Host "  ✅ Table shows detailed skill gap analysis for all teams" -ForegroundColor Green
Write-Host "  ✅ Data loads without errors in console" -ForegroundColor Green

Write-Host "`n3. Chart Data Structure:" -ForegroundColor Yellow
Write-Host "The chart should group skill gaps by team name:" -ForegroundColor White
Write-Host "  - X-axis: Team names" -ForegroundColor Cyan
Write-Host "  - Y-axis: Total skill gaps count" -ForegroundColor Cyan
Write-Host "  - Bars: Red color indicating gap severity" -ForegroundColor Cyan

Write-Host "`n🎯 Test the page manually in the browser now!" -ForegroundColor Green
