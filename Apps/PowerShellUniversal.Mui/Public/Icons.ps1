function Find-MUIIcon {
    <#
    .SYNOPSIS
    Searches the names of the Material icons.

    .DESCRIPTION
    Find-MUIIcon returns the names of the @mui/icons-material icons that match a name, to pass to New-MUIIcon -Icon or to the icon parameters of other cmdlets. A name without wildcards matches every icon whose name contains it; a name with wildcards, such as Arrow*, matches the whole name. The search ignores case. Without -Name, every icon name is returned.

    Each name exists in five variants, chosen with New-MUIIcon -Variant: Filled, Outlined, Rounded, TwoTone and Sharp. Browse the icons at https://mui.com/material-ui/material-icons/.

    .PARAMETER Name
    The text or wildcard pattern to search for. Several names can be given.

    .EXAMPLE
    PS > Find-MUIIcon -Name delete

    Contains. Returns Delete, DeleteForever, DeleteOutline, DeleteSweep, AutoDelete and the other icons whose name contains delete.

    .EXAMPLE
    PS > Find-MUIIcon -Name 'Arrow*' | ForEach-Object { New-MUIIcon -Icon $_ -TitleAccess $_ }

    Wildcard. Shows every icon whose name starts with Arrow.

    .OUTPUTS
    System.String

    .LINK
    New-MUIIcon

    .LINK
    https://mui.com/material-ui/material-icons/
    #>
    [CmdletBinding()]
    [OutputType([string])]
    param(
        [Parameter(Position = 0, ValueFromPipeline)]
        [string[]]$Name
    )

    begin {
        if ($null -eq $Script:MUIIconNames) {
            $Path = Join-Path -Path $Script:MUIModuleRoot -ChildPath 'Data\icons.txt'
            $Script:MUIIconNames = [string[]](Get-Content -LiteralPath $Path | Where-Object { $_ })
        }

        $Found = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::Ordinal)
    }

    process {
        if (-not $Name) {
            $Name = @('*')
        }

        foreach ($Pattern in $Name) {
            if ([string]::IsNullOrWhiteSpace($Pattern)) {
                $Pattern = '*'
            }

            if (-not [System.Management.Automation.WildcardPattern]::ContainsWildcardCharacters($Pattern)) {
                $Pattern = "*$Pattern*"
            }

            $Wildcard = [System.Management.Automation.WildcardPattern]::new($Pattern, [System.Management.Automation.WildcardOptions]::IgnoreCase)
            foreach ($IconName in $Script:MUIIconNames) {
                if ($Wildcard.IsMatch($IconName) -and $Found.Add($IconName)) {
                    $IconName
                }
            }
        }
    }
}
