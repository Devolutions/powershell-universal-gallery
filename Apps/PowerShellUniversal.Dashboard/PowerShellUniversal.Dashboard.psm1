function New-DBApp {
    <#
    .SYNOPSIS
    Creates a dashboard whose views share one page-local data snapshot.
    .EXAMPLE
    New-DBApp -DataSource { Get-Process | Select-Object Name,CPU } -Paging -Search -Content {
        New-DBChart -Type Bar -X Name -Y CPU
        New-DBTable -Column Name,CPU
    }
    #>
    [CmdletBinding()]
    param(
        [Parameter(Mandatory)][scriptblock]$DataSource,
        [Parameter(Mandatory)][scriptblock]$Content,
        [ValidateNotNullOrEmpty()][string]$Title = 'Dashboard',
        [string[]]$Filters = @(),
        [switch]$Search,
        [switch]$Paging,
        [ValidateRange(1, 1000)][int]$PageSize = 25
    )

    $views = @(& $Content)
    if (!$views.Count) { throw 'Content must produce at least one dashboard view.' }
    foreach ($view in $views) {
        if ($view -isnot [hashtable] -or $view.kind -notin 'chart', 'metric', 'table') {
            throw 'Content accepts only New-DBChart, New-DBMetric and New-DBTable views.'
        }
    }

    $id = [guid]::NewGuid().ToString()
    if ($null -eq $PSUConfiguration) {
        # Embed only the author's trusted script, never request data. Register one endpoint, not one per tile.
        $reader = [System.Management.Automation.Language.CodeGeneration]::EscapeSingleQuotedStringContent(
            (Join-Path $PSScriptRoot 'Read-DBData.ps1'))
        $handler = [scriptblock]::Create("& '$reader' -Request `$Body -Source {`n" + $DataSource.ToString() + "`n}")
        $callback = New-Object -TypeName UniversalDashboard.Models.Endpoint -ArgumentList (, $handler) -ErrorAction Stop
        if ($DataSource.File) { $callback.File = [IO.Path]::GetFileName($DataSource.File) }
        $null = $callback.Register($id, $PSCmdlet)
    }

    @{
        Framework = 'PowerShellUniversal.Dashboard'
        title = $Title
        pages = @(@{ type = 'page'; name = $Title; title = $Title; url = '/'; id = $id; defaultHomePage = $true })
        report = @{
            sourceId = $id; views = $views; filters = @($Filters | Select-Object -Unique)
            search = $Search.IsPresent; paging = $Paging.IsPresent; pageSize = $PageSize
        }
    }
}

function New-DBChart {
    <#
    .SYNOPSIS
    Draws a chart using named data fields. An aggregate groups rows by X.
    .EXAMPLE
    New-DBChart -Title 'Volume by team' -Type Bar -X Team -Y Completed,Pending -Aggregate Sum -Options @{ Stacked = $true }
    #>
    [CmdletBinding()]
    param(
        [Parameter(Mandatory)][ValidateSet('Bar', 'Line', 'Area', 'Pie', 'Donut', 'Scatter')][string]$Type,
        [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$X,
        [ValidateNotNullOrEmpty()][string[]]$Y,
        [ValidateSet('None', 'Count', 'Sum', 'Average', 'Min', 'Max')][string]$Aggregate = 'None',
        [string]$Title,
        [hashtable]$Options = @{}
    )

    if ($Aggregate -eq 'Count') {
        if ($Y) { throw 'Count counts rows by X; omit -Y.' }
    } elseif (!$Y) { throw 'Specify -Y unless using -Aggregate Count.' }
    if ($Y.Count -gt 1 -and $Type -in 'Pie', 'Donut', 'Scatter') { throw "$Type accepts a single Y field." }
    foreach ($key in $Options.Keys) {
        switch ($key) {
            'Colors' {
                if (!@($Options.Colors).Count -or @($Options.Colors | Where-Object { $_ -notmatch '^#[a-fA-F0-9]{6}$' }).Count) {
                    throw 'Colors must contain one or more #RRGGBB values.'
                }
            }
            'Legend' { if ($Options.Legend -isnot [bool]) { throw 'Legend must be a Boolean.' } }
            'Stacked' {
                if ($Options.Stacked -isnot [bool] -or $Type -notin 'Bar', 'Area') { throw 'Stacked is a Boolean option for Bar and Area.' }
            }
            default { throw "Unknown chart option '$key'. Supported: Colors, Legend, Stacked." }
        }
    }
    @{
        kind = 'chart'; chartType = $Type.ToLowerInvariant(); x = $X; y = @($Y | Where-Object { $_ })
        aggregate = $Aggregate.ToLowerInvariant()
        title = if ($Title) { $Title } elseif ($Aggregate -eq 'Count') { "Count by $X" } else { "$($Y -join ', ') by $X" }
        options = @{
            stacked = [bool]$Options.Stacked
            legend = if ($Options.ContainsKey('Legend')) { $Options.Legend } else { $true }
            colors = @($Options.Colors | Where-Object { $_ })
        }
    }
}

function New-DBMetric {
    <#
    .SYNOPSIS
    Shows one summary value computed from all matching rows.
    .EXAMPLE
    New-DBMetric -Title 'Total revenue' -Field Revenue -Aggregate Sum
    #>
    [CmdletBinding()]
    param(
        [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$Title,
        [string]$Field,
        [ValidateSet('Count', 'Sum', 'Average', 'Min', 'Max')][string]$Aggregate = 'Count'
    )
    if ($Aggregate -ne 'Count' -and !$Field) { throw "$Aggregate requires -Field." }
    if ($Aggregate -eq 'Count' -and $Field) { throw 'Count counts rows; omit -Field.' }
    @{ kind = 'metric'; title = $Title; field = $Field; aggregate = $Aggregate.ToLowerInvariant() }
}

function New-DBTable {
    <#
    .SYNOPSIS
    Shows named columns in order, with sortable headers and optional app-level paging.
    .EXAMPLE
    New-DBTable -Title 'Orders' -Column OrderId,Region,Revenue
    #>
    [CmdletBinding()]
    param(
        [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string[]]$Column,
        [string]$Title = 'Details'
    )
    if (@($Column | Select-Object -Unique).Count -ne $Column.Count) { throw 'Table columns must be unique.' }
    @{ kind = 'table'; title = $Title; columns = $Column }
}
