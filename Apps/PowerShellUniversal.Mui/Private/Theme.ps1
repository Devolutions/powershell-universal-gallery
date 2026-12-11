function ConvertTo-MUIThemeValue {
    <#
    .SYNOPSIS
    Copies a theme value into hashtables and arrays that ConvertTo-Json serializes with their exact key names.
    #>
    param(
        [AllowNull()]
        [object]$InputObject,
        [string]$Path = 'theme'
    )

    if ($null -eq $InputObject) {
        return $null
    }

    if ($InputObject -is [System.Management.Automation.PSObject] -and $InputObject -isnot [System.Management.Automation.PSCustomObject]) {
        $InputObject = $InputObject.PSObject.BaseObject
    }

    if ($InputObject -is [scriptblock]) {
        throw "The theme value at '$Path' is a script block. Themes run in the browser: pass JavaScript with New-MUIFunction instead."
    }

    if ($InputObject -is [string] -or $InputObject -is [bool] -or $InputObject -is [ValueType]) {
        if ($InputObject -is [enum] -or $InputObject -is [char] -or $InputObject -is [guid]) {
            return $InputObject.ToString()
        }
        return $InputObject
    }

    if ($InputObject.GetType().FullName -eq 'UniversalDashboard.Models.DashboardColor') {
        return $InputObject.HtmlColor
    }

    if ($InputObject -is [System.Collections.IDictionary]) {
        $Result = [ordered]@{}
        foreach ($Key in $InputObject.Keys) {
            $Result[[string]$Key] = ConvertTo-MUIThemeValue -InputObject $InputObject[$Key] -Path "$Path.$Key"
        }
        return $Result
    }

    if ($InputObject -is [System.Management.Automation.PSCustomObject]) {
        $Result = [ordered]@{}
        foreach ($Property in $InputObject.PSObject.Properties) {
            $Result[$Property.Name] = ConvertTo-MUIThemeValue -InputObject $Property.Value -Path "$Path.$($Property.Name)"
        }
        return $Result
    }

    if ($InputObject -is [System.Collections.IEnumerable]) {
        $Items = [System.Collections.Generic.List[object]]::new()
        $Index = 0
        foreach ($Item in $InputObject) {
            $Items.Add((ConvertTo-MUIThemeValue -InputObject $Item -Path "$Path[$Index]"))
            $Index++
        }
        return , $Items.ToArray()
    }

    $InputObject.ToString()
}

function Merge-MUIThemeValue {
    <#
    .SYNOPSIS
    Deep-merges two theme hashtables. Values of -Override win; nested hashtables are merged; arrays are replaced.
    #>
    param(
        [System.Collections.IDictionary]$Base,
        [System.Collections.IDictionary]$Override
    )

    $Result = [ordered]@{}
    if ($Base) {
        foreach ($Key in $Base.Keys) {
            $Result[$Key] = $Base[$Key]
        }
    }

    if ($Override) {
        foreach ($Key in $Override.Keys) {
            $Value = $Override[$Key]
            $Existing = if ($Result.Contains($Key)) { $Result[$Key] } else { $null }
            # A function marker replaces the value instead of being merged into it.
            if ($Existing -is [System.Collections.IDictionary] -and $Value -is [System.Collections.IDictionary] -and
                -not $Value.Contains('$fn') -and -not $Existing.Contains('$fn')) {
                $Result[$Key] = Merge-MUIThemeValue -Base $Existing -Override $Value
            }
            else {
                $Result[$Key] = $Value
            }
        }
    }

    $Result
}

function ConvertTo-MUIThemeJson {
    <#
    .SYNOPSIS
    Validates a theme and serializes it to the JSON string the client reads.
    #>
    param(
        [Parameter(Mandatory)]
        [AllowNull()]
        [object]$Theme
    )

    if ($null -eq $Theme) {
        return $null
    }

    $Value = ConvertTo-MUIThemeValue -InputObject $Theme
    if ($Value -isnot [System.Collections.IDictionary]) {
        throw 'A theme must be a hashtable, as returned by New-MUITheme.'
    }

    ConvertTo-Json -InputObject $Value -Depth 32 -Compress
}
