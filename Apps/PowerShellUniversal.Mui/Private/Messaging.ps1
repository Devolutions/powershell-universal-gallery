function Assert-MUIApp {
    if ($null -eq $DashboardHub) {
        throw 'This command can only be used while a PowerShell Universal app is running, for example in an event handler or a New-MUIDynamic script block.'
    }
}

function Register-MUIEndpoint {
    <#
    .SYNOPSIS
    Registers a script block as a server event handler and returns the marker the client uses to call it.
    #>
    param(
        [Parameter(Mandatory)]
        [object]$Endpoint,
        [Parameter(Mandatory)]
        [string]$Id,
        [Parameter(Mandatory)]
        [System.Management.Automation.PSCmdlet]$Cmdlet
    )

    if ($Endpoint -is [scriptblock]) {
        $Endpoint = New-Object -TypeName 'UniversalDashboard.Models.Endpoint' -ArgumentList (, $Endpoint)
    }

    $null = $Endpoint.Register($Id, $Cmdlet)

    $Name = $Endpoint.Name
    if ([string]::IsNullOrEmpty($Name)) {
        $Name = $Id
    }

    @{ '$event' = $Name }
}

function Send-MUIMessage {
    <#
    .SYNOPSIS
    Sends a message to the browser of the current connection, or to every connection with -Broadcast.
    #>
    param(
        [Parameter(Mandatory)]
        [string]$Method,
        [AllowNull()]
        [object]$Data,
        [switch]$Broadcast
    )

    Assert-MUIApp

    if ($Broadcast -or [string]::IsNullOrEmpty($ConnectionId)) {
        $DashboardHub.SendWebSocketMessage($Method, $Data)
    }
    else {
        $DashboardHub.SendWebSocketMessage($ConnectionId, $Method, $Data)
    }
}

function Invoke-MUIMessageWithResult {
    <#
    .SYNOPSIS
    Sends a message to the browser of the current connection and returns its string reply.
    #>
    param(
        [Parameter(Mandatory)]
        [string]$Method,
        [AllowNull()]
        [object]$Data
    )

    Assert-MUIApp

    if ([string]::IsNullOrEmpty($ConnectionId)) {
        throw "$Method needs a browser connection. Call it from an event handler or a New-MUIDynamic script block of a connected page."
    }

    $DashboardHub.SendWebSocketMessageWithResult($ConnectionId, $Method, $Data)
}

function ConvertFrom-MUIJsonObject {
    param(
        [AllowNull()]
        [object]$InputObject
    )

    if ($null -eq $InputObject) {
        return $null
    }

    if ($InputObject -is [System.Management.Automation.PSCustomObject]) {
        $Result = @{}
        foreach ($Property in $InputObject.PSObject.Properties) {
            $Result[$Property.Name] = ConvertFrom-MUIJsonObject -InputObject $Property.Value
        }
        return $Result
    }

    if ($InputObject -is [array]) {
        $Items = foreach ($Item in $InputObject) {
            , (ConvertFrom-MUIJsonObject -InputObject $Item)
        }
        return , @($Items)
    }

    $InputObject
}

function ConvertFrom-MUIJson {
    <#
    .SYNOPSIS
    Converts JSON returned by the browser into hashtables and arrays (Windows PowerShell 5.1 compatible).
    #>
    param(
        [AllowNull()]
        [AllowEmptyString()]
        [string]$Json
    )

    if ([string]::IsNullOrWhiteSpace($Json) -or $Json -eq 'null') {
        return $null
    }

    $Object = $Json | ConvertFrom-Json
    ConvertFrom-MUIJsonObject -InputObject $Object
}

function Get-MUIPageUrl {
    param([string]$Name)

    '/' + ($Name -replace ' ', '-' -replace '#', '_' -replace '%', '-' -replace "'", '-').Trim('/')
}
