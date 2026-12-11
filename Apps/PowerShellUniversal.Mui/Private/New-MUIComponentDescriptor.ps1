function New-MUIDescriptor {
    <#
    .SYNOPSIS
    Creates the component descriptor that the client renders.
    #>
    param(
        [Parameter(Mandatory)]
        [string]$Component,
        [Parameter(Mandatory)]
        [string]$Id,
        [hashtable]$Props = @{},
        [AllowNull()]
        [object]$Content
    )

    $Descriptor = @{
        type      = 'mui'
        component = $Component
        id        = $Id
        props     = $Props
    }

    if ($null -ne $Content) {
        $Items = ConvertTo-MUIContent -InputObject $Content
        if ($Items.Count -gt 0) {
            $Descriptor['content'] = $Items
        }
    }

    $Descriptor
}

function ConvertTo-MUIPropValue {
    param(
        [Parameter(Mandatory)]
        [string]$Id,
        [Parameter(Mandatory)]
        [string]$PropName,
        [Parameter(Mandatory)]
        [string]$Kind,
        [AllowNull()]
        [object]$Value,
        [Parameter(Mandatory)]
        [System.Management.Automation.PSCmdlet]$Cmdlet
    )

    if ($null -eq $Value) {
        return $null
    }

    switch ($Kind) {
        'event' {
            return Register-MUIEndpoint -Endpoint $Value -Id ($Id + $PropName) -Cmdlet $Cmdlet
        }
        'element' {
            if (Test-MUIDescriptor $Value) {
                return @{ '$element' = $Value['id'] }
            }
            return @{ '$element' = [string]$Value }
        }
        'node' {
            return ConvertTo-MUIContent -InputObject $Value -Unwrap
        }
        'function' {
            if ($Value -is [scriptblock]) {
                throw "The $PropName property runs in the browser. Pass JavaScript source with New-MUIFunction -Script '...' instead of a PowerShell script block."
            }
            if ($Value -is [hashtable] -and $Value.ContainsKey('$fn')) {
                return $Value
            }
            return @{ '$fn' = [string]$Value }
        }
        default {
            return ConvertTo-MUIValue -InputObject $Value
        }
    }
}

function New-MUIComponentDescriptor {
    <#
    .SYNOPSIS
    Converts the bound parameters of a generated New-MUI* cmdlet into a component descriptor.
    #>
    param(
        [Parameter(Mandatory)]
        [string]$Name,
        [Parameter(Mandatory)]
        [string]$Id,
        [Parameter(Mandatory)]
        [System.Collections.IDictionary]$Parameters,
        [Parameter(Mandatory)]
        [System.Management.Automation.PSCmdlet]$Cmdlet
    )

    $Metadata = $Script:MUIComponents[$Name]
    if ($null -eq $Metadata) {
        throw "Unknown MUI component '$Name'."
    }

    $Props = @{}
    foreach ($Key in @($Parameters.Keys)) {
        if ($Key -in 'Content', 'Id', 'Props') {
            continue
        }

        $Map = $Metadata.Parameters[$Key]
        if ($null -eq $Map) {
            continue
        }

        $Value = $Parameters[$Key]
        foreach ($AllowedValue in $Metadata.EnumValues[$Key]) {
            if ([string]$Value -ieq [string]$AllowedValue) {
                $Value = $AllowedValue
                break
            }
        }

        $Value = ConvertTo-MUIPropValue -Id $Id -PropName $Map[0] -Kind $Map[1] -Value $Value -Cmdlet $Cmdlet
        if ($null -ne $Value) {
            # Keeps props such as MenuProps from being camelCased by the server serializer.
            $Props[(ConvertTo-MUIKey $Map[0])] = $Value
        }
    }

    $Extra = $Parameters['Props']
    if ($null -ne $Extra) {
        foreach ($Key in @($Extra.Keys)) {
            $Value = $Extra[$Key]
            $PropName = [string]$Key
            $Kind = 'value'
            if ($Value -is [scriptblock] -or ($null -ne $Value -and $Value.GetType().FullName -eq 'UniversalDashboard.Models.Endpoint')) {
                $Kind = if ($PropName -cmatch '^on[A-Z]') { 'event' } else { 'node' }
            }

            $Converted = ConvertTo-MUIPropValue -Id $Id -PropName $PropName -Kind $Kind -Value $Value -Cmdlet $Cmdlet
            if ($null -ne $Converted) {
                $Props[(ConvertTo-MUIKey $PropName)] = $Converted
            }
        }
    }

    New-MUIDescriptor -Component $Metadata.Component -Id $Id -Props $Props -Content $Parameters['Content']
}

function Resolve-MUIPropName {
    <#
    .SYNOPSIS
    Returns the exact React prop name for a name typed in any case, such as Value for value or menuprops for MenuProps.
    #>
    param(
        [Parameter(Mandatory)]
        [string]$Name
    )

    if ($null -eq $Script:MUIPropNames) {
        $Names = [System.Collections.Generic.Dictionary[string, string]]::new([StringComparer]::OrdinalIgnoreCase)
        foreach ($Component in $Script:MUIComponents.Values) {
            foreach ($Parameter in $Component.Parameters.Values) {
                $Names[$Parameter[0]] = $Parameter[0]
            }
        }

        # Props of the components implemented by this module rather than Material UI.
        foreach ($Extra in 'attributes', 'autoRefresh', 'autoRefreshInterval', 'buttonVariant', 'cancelText', 'disableSubmitOnEnter', 'fallback', 'hideSubmit', 'hideUploadedFileName', 'html', 'icon', 'iconPosition', 'includeSystem', 'loadingComponent', 'locale', 'max', 'min', 'query', 'resetOnSubmit', 'step', 'submitText', 'tag', 'text') {
            $Names[$Extra] = $Extra
        }

        $Script:MUIPropNames = $Names
    }

    $Canonical = $null
    if ($Script:MUIPropNames.TryGetValue($Name, [ref]$Canonical)) {
        return $Canonical
    }

    # React props are camelCase, so an unknown PascalCase name such as Foo becomes foo.
    if ($Name -cmatch '^[A-Z][a-z]') {
        return $Name.Substring(0, 1).ToLowerInvariant() + $Name.Substring(1)
    }

    $Name
}

function ConvertTo-MUIStateValue {
    param(
        [Parameter(Mandatory)]
        [string]$Id,
        [Parameter(Mandatory)]
        [string]$PropName,
        [AllowNull()]
        [object]$Value,
        [Parameter(Mandatory)]
        [System.Management.Automation.PSCmdlet]$Cmdlet
    )

    if ($null -eq $Value) {
        return @{ '$null' = $true }
    }

    $Kind = 'value'
    if ($Value -is [scriptblock] -or $Value.GetType().FullName -eq 'UniversalDashboard.Models.Endpoint') {
        $Kind = if ($PropName -cmatch '^on[A-Z]') { 'event' } else { 'node' }
    }
    elseif (Test-MUIDescriptor $Value) {
        $Kind = 'node'
    }
    elseif ($PropName -in 'anchorEl', 'container' -and $Value -is [string]) {
        $Kind = 'element'
    }

    $Converted = ConvertTo-MUIPropValue -Id $Id -PropName $PropName -Kind $Kind -Value $Value -Cmdlet $Cmdlet
    if ($null -eq $Converted) {
        return @{ '$null' = $true }
    }

    $Converted
}
