function New-MUIDynamic {
    <#
    .SYNOPSIS
    Creates a region of the page whose content is produced by a script block on the server.

    .DESCRIPTION
    New-MUIDynamic runs its script block when the region is rendered and shows the components it outputs. The region runs the script block again when Sync-MUIComponent refreshes it, or periodically with -AutoRefresh.

    Use it for content that depends on data that changes, such as the result of a query, or to update part of a page from an event handler without reloading the page.

    .PARAMETER Id
    The Id of the region, used by Sync-MUIComponent to refresh it. A random Id is generated when it is not set.

    .PARAMETER Content
    The script block that outputs the components of the region.

    .PARAMETER ArgumentList
    Values passed to the script block as $ArgumentList. Sync-MUIComponent -ArgumentList replaces them.

    .PARAMETER AutoRefresh
    Runs the script block again every -AutoRefreshInterval seconds while the page is open.

    .PARAMETER AutoRefreshInterval
    The number of seconds between refreshes when -AutoRefresh is set. Default: 10.

    .PARAMETER LoadingComponent
    The components shown while the script block runs for the first time. Defaults to a progress indicator.

    .EXAMPLE
    PS > New-MUIDynamic -Id 'time' -Content {
    PS >     New-MUITypography -Variant h5 -Content (Get-Date -Format T)
    PS > }
    PS > New-MUIButton -Content 'Refresh' -OnClick { Sync-MUIComponent -Id 'time' }

    Refresh on demand. The button runs the script block again and shows the current time.

    .EXAMPLE
    PS > New-MUIDynamic -AutoRefresh -AutoRefreshInterval 5 -Content {
    PS >     $Process = Get-Process | Sort-Object -Property CPU -Descending | Select-Object -First 1
    PS >     New-MUIChip -Color primary -Label "Top process: $($Process.Name)"
    PS > }

    Automatic refresh. Shows the process that used the most CPU, updated every five seconds.

    .EXAMPLE
    PS > New-MUIDynamic -Id 'slow' -LoadingComponent (New-MUISkeleton -Variant rectangular -Height 80) -Content {
    PS >     Start-Sleep -Seconds 2
    PS >     New-MUIAlert -Severity success -Content 'Loaded'
    PS > }

    Loading component. Shows a skeleton while the script block runs.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    Sync-MUIComponent
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param(
        [string]$Id = [Guid]::NewGuid().ToString(),
        [Parameter(Mandatory, Position = 0)]
        [Endpoint]$Content,
        [object[]]$ArgumentList,
        [Switch]$AutoRefresh,
        [ValidateRange(1, 86400)]
        [int]$AutoRefreshInterval = 10,
        [object]$LoadingComponent
    )

    $Content.ArgumentList = $ArgumentList
    $null = $Content.Register($Id, $PSCmdlet)

    $Props = @{}
    if ($AutoRefresh) {
        $Props['autoRefresh'] = $true
        $Props['autoRefreshInterval'] = $AutoRefreshInterval
    }

    $Loading = ConvertTo-MUIContent -InputObject $LoadingComponent -Unwrap
    if ($null -ne $Loading) {
        $Props['loadingComponent'] = $Loading
    }

    New-MUIDescriptor -Component 'PsuDynamic' -Id $Id -Props $Props
}
