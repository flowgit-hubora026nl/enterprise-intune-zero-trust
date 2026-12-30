#Requires -Version 7.2
[CmdletBinding(SupportsShouldProcess = $true, ConfirmImpact = 'High')]
param(
    [Parameter(Mandatory)][string]$TenantId,
    [Parameter(Mandatory)][string]$PilotGroupId,
    [Parameter(Mandatory)][string]$EmergencyAccessUserId,
    [switch]$Apply
)

$ErrorActionPreference = 'Stop'
Import-Module "$PSScriptRoot/modules/ReferencePolicies.psm1" -Force
Assert-RealObjectId -ObjectId $TenantId -Label 'TenantId'
$plan = Get-ReferenceDeploymentPlan -PilotGroupId $PilotGroupId -EmergencyAccessUserId $EmergencyAccessUserId

if (-not $Apply) {
    $plan | ConvertTo-Json -Depth 20
    Write-Warning 'DRY RUN ONLY. To create unassigned/report-only pilot policies, review docs and explicitly pass -Apply.'
    return
}

if (-not (Get-Module -ListAvailable -Name Microsoft.Graph.Authentication)) {
    throw 'Install Microsoft.Graph.Authentication (PowerShell Gallery) first. See docs/deployment-guide.md.'
}
Import-Module Microsoft.Graph.Authentication -ErrorAction Stop
Connect-MgGraph -TenantId $TenantId -Scopes @('DeviceManagementConfiguration.ReadWrite.All', 'Policy.Read.All', 'Policy.ReadWrite.ConditionalAccess') -NoWelcome
$context = Get-MgContext
if ($context.TenantId -ne $TenantId) { throw 'Authenticated tenant does not match -TenantId. No writes attempted.' }

$base = 'https://graph.microsoft.com/v1.0'
$complianceUrl = "$base/deviceManagement/deviceCompliancePolicies"
$caUrl = "$base/identity/conditionalAccess/policies"

# Read first to fail on duplicate names rather than silently creating multiple objects.
$currentCompliance = @( (Invoke-MgGraphRequest -Method GET -Uri $complianceUrl).value )
$currentCA = @( (Invoke-MgGraphRequest -Method GET -Uri $caUrl).value )
if ($currentCompliance.displayName -contains $plan.compliance.displayName) {
    throw 'A compliance policy with the reference name already exists. Review it manually.'
}
if ($currentCA.displayName -contains $plan.conditionalAccess.displayName) {
    throw 'A Conditional Access policy with the reference name already exists. Review it manually.'
}

# Deliberately separate confirmation points. No assignments; CA is report-only.
if ($PSCmdlet.ShouldProcess("Tenant $TenantId", "Create UNASSIGNED Windows compliance pilot policy")) {
    $result = Invoke-MgGraphRequest -Method POST -Uri $complianceUrl -ContentType 'application/json' -Body ($plan.compliance | ConvertTo-Json -Depth 20)
    Write-Host "Compliance policy created: $($result.id) (unassigned)"
}
if ($PSCmdlet.ShouldProcess("Tenant $TenantId", "Create REPORT-ONLY Conditional Access pilot policy")) {
    $result = Invoke-MgGraphRequest -Method POST -Uri $caUrl -ContentType 'application/json' -Body ($plan.conditionalAccess | ConvertTo-Json -Depth 20)
    Write-Host "Conditional Access policy created: $($result.id) (report-only)"
}
Write-Warning 'Deployment is not complete. Verify pilot enrollment, manual assignments, exclusions, policy effects, licensing and rollback before any enforcement.'
