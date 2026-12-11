<#
.SYNOPSIS
    Verifies the built PowerShellUniversal.Mui module before it is published.

.DESCRIPTION
    Checks the module in the build output folder the way PowerShell Universal consumes it:
    the manifest is valid, the module is discoverable as an app framework, every exported
    function has comment-based help, and the client assets and docs app were shipped.

.PARAMETER Path
    The build output folder. Defaults to the output folder produced by build.ps1.

.EXAMPLE
    .\tools\Test-Module.ps1
#>
[CmdletBinding()]
param(
    [string]$Path = (Join-Path (Join-Path $PSScriptRoot '..') 'output')
)

$ErrorActionPreference = 'Stop'

$Path = (Resolve-Path -LiteralPath $Path).Path
$manifestPath = Join-Path $Path 'PowerShellUniversal.Mui.psd1'
$failures = [System.Collections.Generic.List[string]]::new()

function Assert-Condition {
    param([bool]$Condition, [string]$Message)

    if ($Condition) {
        Write-Host "  ok    $Message"
    }
    else {
        Write-Host "  FAIL  $Message" -ForegroundColor Red
        $failures.Add($Message)
    }
}

Write-Host "Verifying $Path"

$manifest = Test-ModuleManifest -Path $manifestPath -ErrorAction Stop
Assert-Condition ($manifest.Version -ge [version]'1.0.0') "manifest is valid (version $($manifest.Version))"

# PSU registers a framework when the module carries this tag and ships wwwroot\index.html.
Assert-Condition ($manifest.Tags -contains 'PSUAppFramework') 'manifest carries the PSUAppFramework tag'
foreach ($required in 'wwwroot/index.html', 'Docs/index.ps1', 'Data/catalog.json') {
    Assert-Condition (Test-Path -LiteralPath (Join-Path $Path $required)) "output contains $required"
}

$assets = @(Get-ChildItem -Path (Join-Path (Join-Path $Path 'wwwroot') 'assets') -Filter '*.js' -ErrorAction SilentlyContinue)
Assert-Condition ($assets.Count -gt 0) "output contains client scripts ($($assets.Count) files)"

Import-Module -Name $manifestPath -Force -ErrorAction Stop
$module = Get-Module -Name PowerShellUniversal.Mui

$expected = @($manifest.ExportedFunctions.Keys)
$exported = @($module.ExportedFunctions.Keys)
Assert-Condition ($exported.Count -gt 0) "module exports $($exported.Count) functions"
Assert-Condition ($exported.Count -eq $expected.Count) 'every function in the manifest is exported by the module'

$commands = @($module.ExportedCommands.Keys)
foreach ($name in 'New-MUIApp', 'New-MUITextField', 'New-MUITextbox', 'New-MUIDynamic', 'Set-MUIComponent', 'Get-MUIComponent', 'Remove-MUIComponent', 'New-MUITheme') {
    Assert-Condition ($commands -contains $name) "module exports $name"
}

$undocumented = foreach ($name in $exported) {
    $help = Get-Help -Name $name -ErrorAction SilentlyContinue
    if (-not $help.Synopsis -or $help.Synopsis -match '^\s*$' -or $help.Synopsis -eq $name -or -not $help.Examples) {
        $name
    }
}
Assert-Condition (-not $undocumented) 'every exported function has a synopsis and an example'
if ($undocumented) {
    $undocumented | ForEach-Object { Write-Host "          missing help: $_" -ForegroundColor Red }
}

$button = New-MUIButton -Content 'Verify'
Assert-Condition ($null -ne $button) 'a component cmdlet returns a component'

if ($failures.Count) {
    throw "$($failures.Count) verification check(s) failed."
}

Write-Host 'Module verification passed.'
