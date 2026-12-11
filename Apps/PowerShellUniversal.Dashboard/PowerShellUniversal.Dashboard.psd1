@{
    RootModule        = 'PowerShellUniversal.Dashboard.psm1'
    ModuleVersion     = '1.0.0'
    GUID              = '88fb79dd-8680-41fb-8d48-81884ae1d052'
    Author            = 'Devolutions Inc.'
    CompanyName       = 'Devolutions Inc.'
    Description       = 'A single-source analytical dashboard framework for PowerShell Universal.'
    PowerShellVersion = '7.4'
    FunctionsToExport = @('New-DBApp', 'New-DBChart', 'New-DBMetric', 'New-DBTable')
    CmdletsToExport   = @()
    VariablesToExport = @()
    AliasesToExport   = @()
    PrivateData       = @{
        PSData = @{
            Tags        = @('PSUAppFramework', 'app', 'Dashboard', 'Charts', 'React', 'PowerShellUniversal')
            ProjectUri  = 'https://github.com/Devolutions/powershell-universal-gallery/tree/main/Apps/PowerShellUniversal.Dashboard'
            LicenseUri  = 'https://github.com/Devolutions/powershell-universal-gallery/blob/main/LICENSE'
            DisplayName = 'Dashboard App Framework'
        }
    }
}
