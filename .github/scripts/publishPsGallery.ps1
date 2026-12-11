$InputPath = Join-Path $PSScriptRoot '..\..' $env:inputpath

if (-not (Test-Path -LiteralPath $InputPath -PathType Container)) {
    throw "Module path not found: $InputPath"
}

$ManifestPath = Get-ChildItem -Path $InputPath -Filter *.psd1 -File

if ($ManifestPath.Count -ne 1) {
    throw "Expected exactly one module manifest in $InputPath but found $($ManifestPath.Count)."
}

# A module with a build script is published from its build output, not from its source folder.
if (Test-Path -LiteralPath (Join-Path $InputPath 'build.ps1') -PathType Leaf) {
    throw "$InputPath has a build script and must be built before publishing. Use its dedicated build workflow instead."
}

$Manifest = Import-PowerShellDataFile -Path $ManifestPath.FullName

foreach ($RequiredModule in $Manifest.RequiredModules) {
    Install-Module -Name $RequiredModule -Force -Scope CurrentUser
}

$PublishSplat = @{
    Path        = $InputPath
    NuGetApiKey = $env:apitoken
}

Publish-Module @PublishSplat