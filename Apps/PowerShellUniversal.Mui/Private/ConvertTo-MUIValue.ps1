$Script:MUIMarkerKeys = @('$fn', '$event', '$element', '$null', '$json')

function Test-MUIDescriptor {
    param([object]$InputObject)

    $InputObject -is [hashtable] -and $InputObject['type'] -eq 'mui' -and $InputObject.ContainsKey('component')
}

function Test-MUIMarker {
    param([object]$InputObject)

    if ($InputObject -isnot [hashtable] -or $InputObject.Count -ne 1) {
        return $false
    }

    foreach ($Key in $InputObject.Keys) {
        if ($Script:MUIMarkerKeys -contains $Key) {
            return $true
        }
    }

    $false
}

function ConvertTo-MUIKey {
    param([string]$Key)

    # The server serializer lowercases the first letter of every key and fails on empty keys.
    # A leading ^ keeps the exact name; the client removes it.
    if ([string]::IsNullOrEmpty($Key)) {
        return '^'
    }

    if ([char]::IsUpper($Key[0]) -or $Key[0] -eq '^') {
        return '^' + $Key
    }

    $Key
}

function ConvertTo-MUIValue {
    <#
    .SYNOPSIS
    Converts a PowerShell value into a structure that serializes to the JSON the client expects.
    #>
    param(
        [Parameter(ValueFromPipeline)]
        [AllowNull()]
        [object]$InputObject,
        [int]$Depth = 0
    )

    process {
        if ($null -eq $InputObject) {
            return $null
        }

        if ($InputObject -is [System.Management.Automation.PSObject] -and $InputObject -isnot [System.Management.Automation.PSCustomObject]) {
            $InputObject = $InputObject.PSObject.BaseObject
        }

        if ($InputObject -is [string]) {
            return $InputObject
        }

        if ($InputObject -is [System.Management.Automation.SwitchParameter]) {
            return $InputObject.IsPresent
        }

        if ($InputObject -is [bool] -or $InputObject -is [int] -or $InputObject -is [long] -or $InputObject -is [double] -or
            $InputObject -is [decimal] -or $InputObject -is [single] -or $InputObject -is [short] -or $InputObject -is [byte] -or
            $InputObject -is [uint32] -or $InputObject -is [uint64] -or $InputObject -is [uint16] -or $InputObject -is [sbyte]) {
            return $InputObject
        }

        if ($InputObject -is [char] -or $InputObject -is [enum] -or $InputObject -is [guid] -or $InputObject -is [timespan] -or $InputObject -is [uri]) {
            return $InputObject.ToString()
        }

        if ($InputObject -is [datetime] -or $InputObject -is [datetimeoffset]) {
            return $InputObject
        }

        if ($InputObject -is [scriptblock]) {
            return $InputObject.ToString()
        }

        if ($InputObject.GetType().FullName -eq 'UniversalDashboard.Models.Endpoint') {
            return $null
        }

        if ((Test-MUIDescriptor $InputObject) -or (Test-MUIMarker $InputObject)) {
            return $InputObject
        }

        if ($InputObject -is [System.Collections.IDictionary]) {
            $Result = @{}
            foreach ($Key in $InputObject.Keys) {
                $Result[(ConvertTo-MUIKey ([string]$Key))] = ConvertTo-MUIValue -InputObject $InputObject[$Key] -Depth ($Depth + 1)
            }
            return $Result
        }

        if ($InputObject -is [System.Management.Automation.PSCustomObject]) {
            $Result = @{}
            foreach ($Property in $InputObject.PSObject.Properties) {
                $Result[(ConvertTo-MUIKey $Property.Name)] = ConvertTo-MUIValue -InputObject $Property.Value -Depth ($Depth + 1)
            }
            return $Result
        }

        if ($InputObject -is [System.Collections.IEnumerable]) {
            $Items = [System.Collections.Generic.List[object]]::new()
            foreach ($Item in $InputObject) {
                $Items.Add((ConvertTo-MUIValue -InputObject $Item -Depth ($Depth + 1)))
            }
            return , $Items.ToArray()
        }

        if ($Depth -ge 4) {
            return $InputObject.ToString()
        }

        $Result = @{}
        foreach ($Property in $InputObject.PSObject.Properties) {
            if ($Property.MemberType -notin 'Property', 'NoteProperty', 'ScriptProperty', 'AliasProperty', 'CodeProperty') {
                continue
            }

            try {
                $Result[(ConvertTo-MUIKey $Property.Name)] = ConvertTo-MUIValue -InputObject $Property.Value -Depth ($Depth + 1)
            }
            catch {
                Write-Verbose "Skipped property '$($Property.Name)': $($_.Exception.Message)"
            }
        }
        $Result
    }
}

function ConvertTo-MUIProps {
    <#
    .SYNOPSIS
    Converts a hashtable of props. Top-level keys keep their names (the serializer camelCases them); nested values are converted.
    #>
    param(
        [System.Collections.IDictionary]$Properties
    )

    $Result = @{}
    if ($null -eq $Properties) {
        return $Result
    }

    foreach ($Key in $Properties.Keys) {
        $Value = $Properties[$Key]
        if ($null -eq $Value) {
            $Result[[string]$Key] = @{ '$null' = $true }
        }
        else {
            $Result[[string]$Key] = ConvertTo-MUIValue -InputObject $Value
        }
    }

    $Result
}
