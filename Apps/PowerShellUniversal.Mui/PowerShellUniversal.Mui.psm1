$TypeAccelerators = [psobject].Assembly.GetType('System.Management.Automation.TypeAccelerators')
# Outside a PSU app host the model assembly is not loaded; parameters typed [Endpoint] then fall back to scriptblocks.
$EndpointType = 'UniversalDashboard.Models.Endpoint' -as [type]
if ($null -eq $EndpointType) {
    $EndpointType = [scriptblock]
}

try {
    if (-not $TypeAccelerators::Get.ContainsKey('Endpoint')) {
        $TypeAccelerators::Add('Endpoint', $EndpointType)
    }
}
catch {
    Write-Verbose "Unable to register the Endpoint type accelerator: $_"
}

$Script:MUIModuleRoot = $PSScriptRoot

# build.ps1 replaces this region with the concatenated sources so the shipped module imports from a single file.
#region Sources
foreach ($Folder in @('Private', 'Public')) {
    $Path = Join-Path $PSScriptRoot $Folder
    if (Test-Path $Path) {
        Get-ChildItem -Path $Path -Filter '*.ps1' -Recurse | Sort-Object FullName | ForEach-Object {
            . $_.FullName
        }
    }
}
#endregion

$Manifest = Import-PowerShellDataFile -Path (Join-Path $PSScriptRoot 'PowerShellUniversal.Mui.psd1')
Export-ModuleMember -Function $Manifest.FunctionsToExport -Alias $Manifest.AliasesToExport
