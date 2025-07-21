#!/usr/bin/env pwsh

Write-Host "=== Testing UI Display for User Management ===" -ForegroundColor Green

# Test API calls to verify data structure
Write-Host "`n1. Testing API /api/users endpoint:" -ForegroundColor Yellow
try {
    $usersResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/users" -Method GET -Headers @{
        "Authorization" = "Bearer $((Get-Content .\backend\token.txt -Raw).Trim())"
        "Content-Type" = "application/json"
    }
    
    Write-Host "Users count: $($usersResponse.Count)" -ForegroundColor Cyan
    
    foreach ($user in $usersResponse) {
        Write-Host "User: $($user.username) (ID: $($user.ID))" -ForegroundColor White
        Write-Host "  - Roles: $($user.roles -join ', ')" -ForegroundColor Green
        Write-Host "  - Roles type: $($user.roles.GetType().Name)" -ForegroundColor Magenta
        Write-Host "  - Is array: $($user.roles -is [Array])" -ForegroundColor Magenta
        Write-Host ""
    }
} catch {
    Write-Host "Error calling API: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n2. Testing role to permission mapping:" -ForegroundColor Yellow

# Define role to permission mapping (matching frontend logic)
$rolePermissions = @{
    "ADMIN" = @("Manage Users", "Manage Jobs", "Manage Skills", "Manage Teams", "View Reports")
    "SKILL_MANAGER" = @("Manage Jobs", "Manage Skills", "Manage Teams", "View Reports")
    "TEAM_MANAGER" = @("Manage Teams", "View Reports")
    "JOB_MANAGER" = @("Manage Jobs", "View Reports")
    "USER" = @("View Data", "Manage Own Profile")
}

function Get-UserPermissions {
    param([string[]]$roles)
    
    $permissions = @()
    foreach ($role in $roles) {
        if ($rolePermissions.ContainsKey($role)) {
            $permissions += $rolePermissions[$role]
        }
    }
    
    # Remove duplicates
    return $permissions | Sort-Object -Unique
}

# Test permission calculation for each user
if ($usersResponse) {
    foreach ($user in $usersResponse) {
        $userPermissions = Get-UserPermissions -roles $user.roles
        Write-Host "User: $($user.username)" -ForegroundColor White
        Write-Host "  - Roles: $($user.roles -join ', ')" -ForegroundColor Green
        Write-Host "  - Calculated Permissions: $($userPermissions -join ', ')" -ForegroundColor Cyan
        Write-Host "  - Permission count: $($userPermissions.Count)" -ForegroundColor Magenta
        Write-Host ""
    }
}

Write-Host "`n3. Frontend should display:" -ForegroundColor Yellow
Write-Host "- Each user with their roles as colored chips" -ForegroundColor White
Write-Host "- Each user with their calculated permissions as badges" -ForegroundColor White
Write-Host "- No duplicate permissions per user" -ForegroundColor White
Write-Host "- Permissions grouped by role inheritance" -ForegroundColor White

Write-Host "`n=== UI Display Test Complete ===" -ForegroundColor Green
Write-Host "Check the browser at http://localhost:4200/user-management to verify display" -ForegroundColor Cyan
