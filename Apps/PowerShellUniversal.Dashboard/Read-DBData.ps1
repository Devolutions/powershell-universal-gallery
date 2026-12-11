# Runs inside the registered PSU page endpoint. POST requests have an offset;
# a static export invokes the page without event data and needs the complete snapshot.
param([Parameter(Mandatory)][scriptblock]$Source, $Request)

$ErrorActionPreference = 'Stop'
$batchSize = 1000
$paged = $null -ne $Request -and $Request -ne ''
$offset = 0
if ($paged) {
    if ($Request -is [string]) { $Request = ConvertFrom-Json -InputObject $Request }
    if ($null -eq $Request.offset -or ![int]::TryParse([string]$Request.offset, [ref]$offset) -or $offset -lt 0) {
        throw 'A data request requires a non-negative integer offset.'
    }
}

if ($offset -eq 0) {
    $rows = @(& $Source)
    if ($rows.Count -and $rows[0] -is [string]) {
        # Accept both Get-Content and Get-Content -Raw when reading one JSON document.
        $rows = @(ConvertFrom-Json -InputObject ($rows -join "`n") -AsHashtable)
    }
    foreach ($row in $rows) {
        if ($null -eq $row -or $row -is [ValueType] -or $row -is [string] -or $row -is [array]) {
            throw 'DataSource must return records or a JSON document containing records.'
        }
    }
    if ($paged -and $rows.Count -gt $batchSize) { $Page:DBDashboardRows = $rows }
} else {
    $rows = $Page:DBDashboardRows
    if ($null -eq $rows -or $offset -ge $rows.Count) { throw 'The dashboard snapshot has expired or the offset is out of range. Reload the page.' }
}

$total = $rows.Count
$end = if ($paged) { [Math]::Min([long]$offset + $batchSize, $total) } else { $total }
$items = if ($offset -eq 0 -and $end -eq $total) { ,$rows } else { ,$rows[$offset..($end - 1)] }
if ($paged -and $end -eq $total -and $offset -gt 0) { $Page:DBDashboardRows = $null }

# The PSU descriptor serializer transforms property names. Preserve authors' case and literal field names.
@{ offset = $offset; total = $total; rowsJson = ConvertTo-Json -InputObject $items -Depth 20 -Compress }
