#!/usr/bin/env pwsh

Write-Host "=== Debug Skill Gap Component Loading ===" -ForegroundColor Green

Write-Host "`n1. Testing the API calls that the component makes:" -ForegroundColor Yellow

# Test 1: Load teams (this is what the component does first)
Write-Host "`nStep 1: Loading teams..." -ForegroundColor Cyan
try {
    $teamsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/teams" -Method GET -Headers @{
        "Authorization" = "Bearer $((Get-Content .\backend\token.txt -Raw).Trim())"
        "Content-Type" = "application/json"
    }
    
    $teams = $teamsResponse.data
    Write-Host "✅ Teams loaded: $($teams.Count) teams" -ForegroundColor Green
    
    # Test 2: Load skill gaps for each team (this is what the component does next)
    Write-Host "`nStep 2: Loading skill gaps for each team..." -ForegroundColor Cyan
    
    $allSkillGaps = @()
    $teamGapCounts = @{}
    
    foreach ($team in $teams) {
        Write-Host "  Loading skill gaps for team: $($team.name)" -ForegroundColor White
        
        try {
            $skillGapsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/teams/$($team.ID)/skill-gaps" -Method GET -Headers @{
                "Authorization" = "Bearer $((Get-Content .\backend\token.txt -Raw).Trim())"
                "Content-Type" = "application/json"
            }
            
            if ($skillGapsResponse -and $skillGapsResponse.Count -gt 0) {
                Write-Host "    ✅ Found $($skillGapsResponse.Count) skill gaps" -ForegroundColor Green
                
                # Simulate what the component does: add team_name to each gap
                $teamGapCount = 0
                foreach ($gap in $skillGapsResponse) {
                    $enhancedGap = [PSCustomObject]@{
                        team_name = $team.name
                        team_id = $team.ID
                        skill_name = $gap.skillName
                        required_level = $gap.required
                        current_count = $gap.currentCount
                        gap = $gap.gap
                    }
                    $allSkillGaps += $enhancedGap
                    
                    if ($gap.gap -gt 0) {
                        $teamGapCount += $gap.gap
                    }
                    
                    Write-Host "      - $($gap.skillName): Gap $($gap.gap)" -ForegroundColor Gray
                }
                
                if ($teamGapCount -gt 0) {
                    $teamGapCounts[$team.name] = $teamGapCount
                }
            } else {
                Write-Host "    ℹ️  No skill gaps for this team" -ForegroundColor Gray
            }
            
        } catch {
            Write-Host "    ❌ Error loading skill gaps: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    
    Write-Host "`nStep 3: Component data simulation:" -ForegroundColor Cyan
    Write-Host "Total skill gaps collected: $($allSkillGaps.Count)" -ForegroundColor White
    Write-Host "Gaps with deficits: $(($allSkillGaps | Where-Object { $_.gap -gt 0 }).Count)" -ForegroundColor White
    Write-Host "Unique skills: $(($allSkillGaps | Select-Object -Property skill_name -Unique).Count)" -ForegroundColor White
    Write-Host "Affected teams: $(($allSkillGaps | Select-Object -Property team_id -Unique).Count)" -ForegroundColor White
    
    Write-Host "`nStep 4: Chart data simulation:" -ForegroundColor Cyan
    if ($teamGapCounts.Count -gt 0) {
        Write-Host "Chart should display:" -ForegroundColor White
        $teamGapCounts.GetEnumerator() | Sort-Object Value -Descending | ForEach-Object {
            Write-Host "  - $($_.Key): $($_.Value) total gaps" -ForegroundColor Green
        }
        
        Write-Host "`nChart labels: $($teamGapCounts.Keys -join ', ')" -ForegroundColor Cyan
        Write-Host "Chart values: $($teamGapCounts.Values -join ', ')" -ForegroundColor Cyan
    } else {
        Write-Host "Chart will show: No data (empty dataset)" -ForegroundColor Yellow
    }
    
} catch {
    Write-Host "❌ Error in API testing: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n2. Frontend debugging steps:" -ForegroundColor Yellow
Write-Host "Open browser console (F12) and go to: http://localhost:4200/skill-gap" -ForegroundColor Cyan
Write-Host "Look for console logs:" -ForegroundColor White
Write-Host "  - 'All team skill gaps loaded: ...' - should show the combined data" -ForegroundColor Gray
Write-Host "  - Chart should render with bars for teams that have gaps" -ForegroundColor Gray
Write-Host "  - If chart shows 'Loading chart data...', check for errors in console" -ForegroundColor Gray

Write-Host "`n3. Expected results:" -ForegroundColor Yellow
Write-Host "✅ Summary cards should show actual numbers" -ForegroundColor Green
Write-Host "✅ Chart should display bars for teams with gaps" -ForegroundColor Green
Write-Host "✅ Table should list all skill gaps from all teams" -ForegroundColor Green

Write-Host "`n🔍 Check the browser now!" -ForegroundColor Green
