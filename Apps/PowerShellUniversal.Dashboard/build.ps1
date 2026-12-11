[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    npm ci --no-fund --no-audit
    if ($LASTEXITCODE) { throw 'Dashboard dependency restore failed.' }
    npm run build
    if ($LASTEXITCODE) { throw 'Dashboard client build failed.' }
    Copy-Item PowerShellUniversal.Dashboard.psd1,PowerShellUniversal.Dashboard.psm1,Read-DBData.ps1,README.md -Destination output -Force
    Copy-Item examples -Destination output -Recurse -Force
} finally {
    Pop-Location
}
