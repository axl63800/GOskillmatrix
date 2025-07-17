$token = Get-Content token.txt -Raw
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}
$body = Get-Content update_team.json -Raw

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/teams/1" -Method PUT -Headers $headers -Body $body
    Write-Output "Success: $($response | ConvertTo-Json)"
} catch {
    Write-Output "Error: $($_.Exception.Message)"
    Write-Output "Response: $($_.ErrorDetails.Message)"
}
