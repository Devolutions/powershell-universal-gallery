param([switch]$Fixture)
$ErrorActionPreference = 'Stop'
$out = Join-Path $PSScriptRoot '..\output'
$manifest = Test-ModuleManifest (Join-Path $out 'PowerShellUniversal.Dashboard.psd1')
if ('PSUAppFramework' -notin $manifest.Tags -or !(Test-Path (Join-Path $out 'wwwroot\index.html'))) {
    throw 'Build the discoverable framework and its assets before testing.'
}
Import-Module $manifest.Path -Force

# PSU's configuration pass builds the descriptor without registering live endpoints.
$global:PSUConfiguration = $true
$fixtureSource = {
    foreach ($n in 1..1001) {
        @{ 'Order.Id' = "Order $n"; Region = if ($n -lt 999) { 'East' } else { 'West' }; Revenue = $n }
    }
}
$app = New-DBApp -Title Orders -Paging -PageSize 2 -Search -Filters Region -DataSource $fixtureSource -Content {
    New-DBMetric -Title 'Total revenue' -Aggregate Sum -Field Revenue
    foreach ($type in 'Bar', 'Line', 'Area', 'Donut', 'Pie') {
        New-DBChart -Type $type -Title "$type revenue" -X Region -Y Revenue -Aggregate Sum
    }
    New-DBChart -Type Scatter -Title Distribution -X Revenue -Y Revenue
    New-DBTable -Title Details -Column 'Order.Id',Region,Revenue
}
if ($app.pages.Count -ne 1 -or $app.pages[0].id -ne $app.report.sourceId -or $app.report.views.Count -ne 8) {
    throw 'Expected a single dashboard endpoint for all eight views.'
}
$example = & (Join-Path $out 'examples\operations.ps1')
if ($example.report.views.Count -ne 9) { throw 'Showcase did not produce its views.' }

# A variable drive in this scope stands in for PSU's per-page provider in this isolated test process.
$null = New-PSDrive -Name Page -PSProvider Variable -Root ''
$reader = Join-Path $out 'Read-DBData.ps1'
$first = . $reader -Source $fixtureSource -Request '{"offset":0}'
$last = . $reader -Source { throw 'Source was evaluated twice.' } -Request '{"offset":1000}'
if ($first.total -ne 1001 -or ($first.rowsJson | ConvertFrom-Json).Count -ne 1000 -or
    $last.offset -ne 1000 -or $last.rowsJson -notlike '*"Order.Id":"Order 1001"*' -or $null -ne $Page:DBDashboardRows) {
    throw 'Live transport lost the snapshot, field name, last row or page boundary.'
}
$snapshot = & $reader -Source $fixtureSource
$singleton = & $reader -Source { '[', '{"ID":1}', ']' } -Request '{"offset":0}'
$empty = & $reader -Source { } -Request '{"offset":0}'
if ($snapshot.total -ne 1001 -or $singleton.rowsJson -cne '[{"ID":1}]' -or $empty.rowsJson -ne '[]') {
    throw 'Static snapshot, multiline JSON or empty page did not round-trip.'
}
if ($Fixture) {
    @{ dashboard = $app; batches = @($first, $last); snapshot = $snapshot } | ConvertTo-Json -Depth 20 -Compress
}
