function Add-MUINavigationItem {
    param(
        [Parameter(Mandatory)]
        [AllowEmptyCollection()]
        [System.Collections.Generic.List[object]]$List,
        [AllowNull()]
        [object]$InputObject
    )

    if ($null -eq $InputObject) {
        return
    }

    if ($InputObject -is [scriptblock]) {
        foreach ($Item in @(& $InputObject)) {
            Add-MUINavigationItem -List $List -InputObject $Item
        }
        return
    }

    if ($InputObject -is [string]) {
        $List.Add(@{
                type = 'navItem'
                id   = [Guid]::NewGuid().ToString()
                text = $InputObject
                url  = Get-MUIPageUrl -Name $InputObject
            })
        return
    }

    if ($InputObject -is [System.Collections.IDictionary]) {
        if ($InputObject['type'] -eq 'navItem' -or (Test-MUIDescriptor $InputObject)) {
            $List.Add($InputObject)
        }
        else {
            Write-Warning 'Navigation items must be created with New-MUINavigationItem or a New-MUI* component cmdlet. The item was skipped.'
        }
        return
    }

    if ($InputObject -is [System.Collections.IEnumerable]) {
        foreach ($Item in $InputObject) {
            Add-MUINavigationItem -List $List -InputObject $Item
        }
        return
    }

    Write-Warning "Navigation items of type $($InputObject.GetType().FullName) are not supported. The item was skipped."
}

function ConvertTo-MUINavigation {
    <#
    .SYNOPSIS
    Normalizes navigation input (items, components, page names or a script block) into an array.
    #>
    param(
        [AllowNull()]
        [object]$InputObject
    )

    if ($null -eq $InputObject) {
        return $null
    }

    $List = [System.Collections.Generic.List[object]]::new()
    Add-MUINavigationItem -List $List -InputObject $InputObject
    , $List.ToArray()
}

function ConvertTo-MUIPageIcon {
    param(
        [AllowNull()]
        [object]$Icon
    )

    if ($null -eq $Icon) {
        return $null
    }

    if ($Icon -is [string]) {
        return $Icon
    }

    if (Test-MUIDescriptor $Icon) {
        return $Icon
    }

    if ($Icon -is [System.Collections.IDictionary]) {
        foreach ($Key in 'icon', 'name') {
            if ($Icon[$Key] -is [string]) {
                return $Icon[$Key]
            }
        }
    }

    throw 'The icon must be the name of a Material icon, such as Home, or a component such as New-MUIIcon -Icon Home.'
}

function ConvertFrom-MUIDashboardPage {
    <#
    .SYNOPSIS
    Converts a page created with New-UDPage into the page format of this framework.
    #>
    param(
        [Parameter(Mandatory)]
        [object]$Page
    )

    $Navigation = $null
    if ($null -ne $Page.Navigation) {
        $Supported = @($Page.Navigation | Where-Object { $_ -is [System.Collections.IDictionary] -and ($_['type'] -eq 'navItem' -or (Test-MUIDescriptor $_)) })
        if ($Supported.Count -gt 0) {
            $Navigation = $Supported
        }
    }

    @{
        type                  = 'page'
        id                    = [string]$Page.ComponentId
        name                  = $Page.Name
        url                   = $Page.Url
        title                 = $Page.Title
        description           = $Page.Description
        icon                  = ConvertTo-MUIPageIcon -Icon $Page.Icon
        defaultHomePage       = if ($Page.DefaultHomePage) { $true } else { $null }
        blank                 = if ($Page.Blank) { $true } else { $null }
        hideNavigation        = if ($Page.HideNavigation) { $true } else { $null }
        hideUserName          = if ($Page.HideUserName) { $true } else { $null }
        navigation            = $Navigation
        navigationLayout      = $Page.NavLayout
        loadNavigation        = $null -ne $Page.LoadNavigation
        headerContent         = $null -ne $Page.HeaderContent
        loadTitle             = $null -ne $Page.LoadTitle
        logo                  = $Page.Logo
        headerPosition        = $Page.HeaderPosition
        headerColor           = $Page.HeaderColor
        headerBackgroundColor = $Page.HeaderBackgroundColor
        role                  = $Page.Role
    }
}

function Add-MUIPage {
    param(
        [Parameter(Mandatory)]
        [AllowEmptyCollection()]
        [System.Collections.Generic.List[object]]$List,
        [Parameter(Mandatory)]
        [AllowEmptyCollection()]
        [System.Collections.Generic.HashSet[string]]$Names,
        [AllowNull()]
        [object]$InputObject
    )

    if ($null -eq $InputObject) {
        return
    }

    if ($InputObject -is [System.Management.Automation.PSObject]) {
        $InputObject = $InputObject.PSObject.BaseObject
    }

    $Page = $null
    if ($InputObject -is [System.Collections.IDictionary] -and $InputObject['type'] -eq 'page') {
        $Page = $InputObject
    }
    elseif ($InputObject.GetType().FullName -eq 'PowerShellUniversal.DashboardPage') {
        $Page = ConvertFrom-MUIDashboardPage -Page $InputObject
    }
    elseif ($InputObject -is [System.Collections.IEnumerable] -and $InputObject -isnot [string] -and $InputObject -isnot [System.Collections.IDictionary]) {
        foreach ($Item in $InputObject) {
            Add-MUIPage -List $List -Names $Names -InputObject $Item
        }
        return
    }
    else {
        Write-Warning 'Pages must be created with New-MUIPage or New-UDPage. The item was skipped.'
        return
    }

    if ($Names.Add([string]$Page['name'])) {
        $List.Add($Page)
    }
}
