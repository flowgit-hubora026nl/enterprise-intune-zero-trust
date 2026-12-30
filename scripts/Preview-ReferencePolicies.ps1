#Requires -Version 7.2
[CmdletBinding()]
param(
    [string]$PilotGroupId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    [string]$EmergencyAccessUserId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    [string]$OutputPath = ''
)
Import-Module "$PSScriptRoot/modules/ReferencePolicies.psm1" -Force
$plan = Get-ReferenceDeploymentPlan -PilotGroupId $PilotGroupId -EmergencyAccessUserId $EmergencyAccessUserId
$json = $plan | ConvertTo-Json -Depth 20
if ($OutputPath) {
    $destination = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputPath)
    $directory = Split-Path -Parent $destination
    if (-not (Test-Path $directory)) { New-Item -ItemType Directory -Path $directory -Force | Out-Null }
    Set-Content -LiteralPath $destination -Value $json -Encoding utf8
    Write-Host "Preview written to $destination (no tenant changes)."
} else {
    Write-Output $json
}
