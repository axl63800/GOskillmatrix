#!/usr/bin/env pwsh

Write-Host "=== Creating Test Data for Skill Gap Chart ===" -ForegroundColor Green

# First, let's see what skills exist
Write-Host "`n1. Getting available skills:" -ForegroundColor Yellow

try {
    $skillsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers @{
        "Authorization" = "Bearer $((Get-Content .\backend\token.txt -Raw).Trim())"
        "Content-Type" = "application/json"
    }
    
    Write-Host "Available skills:" -ForegroundColor Cyan
    $skillsResponse | ForEach-Object {
        Write-Host "  - $($_.name) (ID: $($_.ID))" -ForegroundColor Gray
    }
    
    # Get teams
    $teamsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/teams" -Method GET -Headers @{
        "Authorization" = "Bearer $((Get-Content .\backend\token.txt -Raw).Trim())"
        "Content-Type" = "application/json"
    }
    
    $teams = $teamsResponse.data
    Write-Host "`nFound teams:" -ForegroundColor Cyan
    $teams | ForEach-Object {
        Write-Host "  - $($_.name) (ID: $($_.ID))" -ForegroundColor Gray
    }
    
    # Add some skill requirements to teams to create more realistic data
    Write-Host "`n2. Adding skill requirements to teams (if needed):" -ForegroundColor Yellow
    
    # Add skills to first team (assuming it needs more variety)
    $firstTeam = $teams | Select-Object -First 1
    if ($firstTeam) {
        Write-Host "Adding skills to team: $($firstTeam.name)" -ForegroundColor White
        
        # You can uncomment and modify these to add more skills
        # For now, we'll just verify current data
        
        Write-Host "Current skill gaps for $($firstTeam.name):" -ForegroundColor Cyan
        $skillGapsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/teams/$($firstTeam.ID)/skill-gaps" -Method GET -Headers @{
            "Authorization" = "Bearer $((Get-Content .\backend\token.txt -Raw).Trim())"
            "Content-Type" = "application/json"
        }
        
        if ($skillGapsResponse -and $skillGapsResponse.Count -gt 0) {
            $skillGapsResponse | ForEach-Object {
                $status = if ($_.gap -eq 0) { "✅ COVERED" } else { "❌ GAP: $($_.gap)" }
                Write-Host "  * $($_.skillName): Level $($_.required) ($($_.currentCount)/$($_.requiredCount)) $status" -ForegroundColor Gray
            }
        } else {
            Write-Host "  No skill requirements found" -ForegroundColor Gray
        }
    }
    
    Write-Host "`n3. Summary for Chart Testing:" -ForegroundColor Yellow
    Write-Host "Teams with skill gaps:" -ForegroundColor White
    
    $totalGapsPerTeam = @{}
    
    foreach ($team in $teams) {
        try {
            $skillGapsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/teams/$($team.ID)/skill-gaps" -Method GET -Headers @{
                "Authorization" = "Bearer $((Get-Content .\backend\token.txt -Raw).Trim())"
                "Content-Type" = "application/json"
            }
            
            $gapsWithDeficit = $skillGapsResponse | Where-Object { $_.gap -gt 0 }
            $totalGaps = ($gapsWithDeficit | Measure-Object -Property gap -Sum).Sum
            
            if ($totalGaps -gt 0) {
                $totalGapsPerTeam[$team.name] = $totalGaps
                Write-Host "  - $($team.name): $totalGaps total gaps" -ForegroundColor Green
            } else {
                Write-Host "  - $($team.name): No gaps" -ForegroundColor Gray
            }
            
        } catch {
            Write-Host "  - $($team.name): Error loading gaps" -ForegroundColor Red
        }
    }
    
    Write-Host "`n4. Expected Chart Data:" -ForegroundColor Yellow
    if ($totalGapsPerTeam.Count -gt 0) {
        Write-Host "The chart should display bars for:" -ForegroundColor White
        $totalGapsPerTeam.GetEnumerator() | Sort-Object Value -Descending | ForEach-Object {
            Write-Host "  - $($_.Key): $($_.Value) gaps" -ForegroundColor Cyan
        }
    } else {
        Write-Host "No teams with skill gaps found. Chart will show 'No data' or empty." -ForegroundColor Gray
    }
    
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎯 Now open http://localhost:4200/skill-gap to see the chart!" -ForegroundColor Green
