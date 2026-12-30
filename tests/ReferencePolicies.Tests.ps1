BeforeAll {
    Import-Module "$PSScriptRoot/../scripts/modules/ReferencePolicies.psm1" -Force
    $pilot = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
    $emergency = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
}
Describe 'Windows pilot compliance policy' {
    It 'requires disk encryption and secure boot' {
        $policy = New-WindowsCompliancePayload
        $policy.bitLockerEnabled | Should -BeTrue
        $policy.storageRequireEncryption | Should -BeTrue
        $policy.secureBootEnabled | Should -BeTrue
    }
    It 'includes required scheduled action configuration' {
        $policy = New-WindowsCompliancePayload
        $policy.scheduledActionsForRule.Count | Should -BeGreaterThan 0
    }
}
Describe 'Conditional Access safe defaults' {
    It 'always starts in report-only mode' {
        $policy = New-ConditionalAccessPayload -PilotGroupId $pilot -EmergencyAccessUserId $emergency
        $policy.state | Should -Be 'enabledForReportingButNotEnforced'
    }
    It 'targets the pilot group and excludes emergency access' {
        $policy = New-ConditionalAccessPayload -PilotGroupId $pilot -EmergencyAccessUserId $emergency
        $policy.conditions.users.includeGroups | Should -Contain $pilot
        $policy.conditions.users.excludeUsers | Should -Contain $emergency
    }
    It 'never uses All for included users' {
        $policy = New-ConditionalAccessPayload -PilotGroupId $pilot -EmergencyAccessUserId $emergency
        $policy.conditions.users.includeGroups | Should -Not -Contain 'All'
    }
    It 'rejects the sample tenant IDs used in documentation' {
        { New-ConditionalAccessPayload -PilotGroupId '11111111-1111-4111-8111-111111111111' -EmergencyAccessUserId $emergency } | Should -Throw
    }
    It 'rejects invalid object IDs' {
        { New-ConditionalAccessPayload -PilotGroupId 'not-a-guid' -EmergencyAccessUserId $emergency } | Should -Throw
    }
}
