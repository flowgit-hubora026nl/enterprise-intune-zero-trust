#Requires -Version 7.2
[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$TenantId,
    [string]$OutputPath = "$PSScriptRoot/../artifacts/policy-inventory.json"
)
$ErrorActionPreference = 'Stop'
if (-not (Get-Module -ListAvailable -Name Microsoft.Graph.Authentication)) {
    throw 'Microsoft.Graph.Authentication is needed for an actual tenant inventory.'
}
Import-Module Microsoft.Graph.Authentication -ErrorAction Stop
Connect-MgGraph -TenantId $TenantId -Scopes @('DeviceManagementConfiguration.Read.All', 'Policy.Read.All') -NoWelcome
if ((Get-MgContext).TenantId -ne $TenantId) { throw 'Unexpected tenant.' }
$collections = @(
    @{ kind = 'intune-compliance'; url = 'https://graph.microsoft.com/v1.0/deviceManagement/deviceCompliancePolicies' },
    @{ kind = 'conditional-access'; url = 'https://graph.microsoft.com/v1.0/identity/conditionalAccess/policies' }
)
$items = @()
foreach ($collection in $collections) {
    $uri = $collection.url
    do {
        $page = Invoke-MgGraphRequest -Method GET -Uri $uri
        foreach ($p in @($page.value)) {
            # Include only policy metadata. No device identities, users, tokens or rule payloads.
            $items += [ordered]@{ kind = $collection.kind; displayName = $p.displayName; state = $p.state; id = $p.id }
        }
        $uri = $page['@odata.nextLink']
    } while ($uri)
}
$dest = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputPath)
$directory = Split-Path -Parent $dest
if (-not (Test-Path $directory)) { New-Item -ItemType Directory -Path $directory -Force | Out-Null }
@{ generatedUtc = [DateTime]::UtcNow.ToString('o'); policies = @($items) } | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $dest -Encoding utf8
Write-Host "Metadata-only inventory saved locally to $dest. Do not commit tenant exports."
