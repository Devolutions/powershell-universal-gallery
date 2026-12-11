function Add-MUIContentItem {
    param(
        [System.Collections.Generic.List[object]]$Items,
        [AllowNull()]
        [object]$InputObject
    )

    if ($null -eq $InputObject) {
        return
    }

    if ($InputObject -is [System.Management.Automation.PSObject] -and $InputObject -isnot [System.Management.Automation.PSCustomObject]) {
        $InputObject = $InputObject.PSObject.BaseObject
    }

    if ($InputObject -is [string]) {
        $Items.Add($InputObject)
        return
    }

    if ($InputObject -is [scriptblock]) {
        foreach ($Output in (& $InputObject)) {
            Add-MUIContentItem -Items $Items -InputObject $Output
        }
        return
    }

    if ((Test-MUIDescriptor $InputObject) -or ($InputObject -is [hashtable] -and $InputObject.Count -eq 1 -and $InputObject.ContainsKey('$fn'))) {
        $Items.Add($InputObject)
        return
    }

    if ($InputObject -is [int] -or $InputObject -is [long] -or $InputObject -is [double] -or $InputObject -is [decimal] -or
        $InputObject -is [single] -or $InputObject -is [short] -or $InputObject -is [byte]) {
        $Items.Add($InputObject)
        return
    }

    if ($InputObject.GetType().FullName -eq 'UniversalDashboard.Models.Endpoint') {
        return
    }

    if ($InputObject -is [System.Collections.IDictionary] -or $InputObject -is [System.Management.Automation.PSCustomObject]) {
        $Items.Add(($InputObject | ConvertTo-Json -Compress -Depth 5))
        return
    }

    if ($InputObject -is [System.Collections.IEnumerable]) {
        foreach ($Item in $InputObject) {
            Add-MUIContentItem -Items $Items -InputObject $Item
        }
        return
    }

    $Items.Add($InputObject.ToString())
}

function ConvertTo-MUIContent {
    <#
    .SYNOPSIS
    Flattens content (strings, components, script blocks and arrays of them) into a list of renderable items.
    #>
    param(
        [AllowNull()]
        [object]$InputObject,
        # Return $null for no items and the item itself for a single item, as node props expect.
        [switch]$Unwrap
    )

    $Items = [System.Collections.Generic.List[object]]::new()
    Add-MUIContentItem -Items $Items -InputObject $InputObject

    if ($Unwrap) {
        if ($Items.Count -eq 0) {
            return $null
        }

        if ($Items.Count -eq 1) {
            return $Items[0]
        }
    }

    , $Items.ToArray()
}
