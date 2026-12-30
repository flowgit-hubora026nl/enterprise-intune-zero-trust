Set-StrictMode -Version Latest

function Assert-RealObjectId {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory)][string]$ObjectId,
        [Parameter(Mandatory)][string]$Label
    )
    $parsed = [guid]::Empty
    if (-not [guid]::TryParse($ObjectId, [ref]$parsed) -or $parsed -eq [guid]::Empty) {
        throw "$Label must be a non-empty Microsoft Entra object GUID."
    }
    $examples = @(
        '11111111-1111-4111-8111-111111111111',
        '22222222-2222-4222-8222-222222222222',
        '33333333-3333-4333-8333-333333333333'
    )
    if ($ObjectId -in $examples) {
        throw "$Label is a sample GUID, not a real tenant object ID."
    }
}

function New-WindowsCompliancePayload {
    [CmdletBinding()]
    param([string]$Name = '[REFERENCE] Windows secure baseline - PILOT')
    return [ordered]@{
        '@odata.type'           = '#microsoft.graph.windows10CompliancePolicy'
        displayName             = $Name
        description             = 'Portfolio reference policy. Pilot test only; unassigned after creation.'
        passwordRequired        = $true
        passwordBlockSimple     = $true
        passwordMinimumLength   = 8
        passwordRequiredType    = 'deviceDefault'
        requireHealthyDeviceReport = $true
        bitLockerEnabled        = $true
        secureBootEnabled       = $true
        storageRequireEncryption = $true
        scheduledActionsForRule = @(
            [ordered]@{
                ruleName = 'PasswordRequired'
                scheduledActionConfigurations = @(
                    [ordered]@{
                        actionType = 'block'
                        gracePeriodHours = 0
                        notificationTemplateId = ''
                        notificationMessageCCList = @()
                    }
                )
            }
        )
    }
}

function New-ConditionalAccessPayload {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory)][string]$PilotGroupId,
        [Parameter(Mandatory)][string]$EmergencyAccessUserId,
        [string]$Name = '[REFERENCE] Require compliant Windows - PILOT (report-only)'
    )
    Assert-RealObjectId -ObjectId $PilotGroupId -Label 'PilotGroupId'
    Assert-RealObjectId -ObjectId $EmergencyAccessUserId -Label 'EmergencyAccessUserId'
    if ($PilotGroupId -eq $EmergencyAccessUserId) {
        throw 'PilotGroupId and EmergencyAccessUserId must refer to different objects.'
    }
    return [ordered]@{
        displayName = $Name
        state = 'enabledForReportingButNotEnforced'
        conditions = [ordered]@{
            users = [ordered]@{
                includeGroups = @($PilotGroupId)
                excludeUsers  = @($EmergencyAccessUserId)
            }
            applications = [ordered]@{ includeApplications = @('All') }
            clientAppTypes = @('all')
            platforms = [ordered]@{ includePlatforms = @('windows') }
        }
        grantControls = [ordered]@{
            operator = 'OR'
            builtInControls = @('compliantDevice')
        }
    }
}

function Get-ReferenceDeploymentPlan {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory)][string]$PilotGroupId,
        [Parameter(Mandatory)][string]$EmergencyAccessUserId
    )
    $compliance = New-WindowsCompliancePayload
    $conditionalAccess = New-ConditionalAccessPayload -PilotGroupId $PilotGroupId -EmergencyAccessUserId $EmergencyAccessUserId
    return [ordered]@{
        note = 'PREVIEW ONLY. No change has been made to any tenant.'
        compliance = $compliance
        conditionalAccess = $conditionalAccess
        manualSteps = @('Review tenant licensing and identity permissions', 'Create separate pilot users and devices', 'Assign compliance policy only to pilot group after testing', 'Inspect Conditional Access report-only sign-in outcomes', 'Confirm emergency access and tested rollback before wider rollout')
    }
}

Export-ModuleMember -Function Assert-RealObjectId, New-WindowsCompliancePayload, New-ConditionalAccessPayload, Get-ReferenceDeploymentPlan
