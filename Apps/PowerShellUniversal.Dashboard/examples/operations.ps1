New-DBApp -Title 'Service operations' -Paging -PageSize 12 -Search -Filters Region,Service -DataSource {
    $regions = 'Americas', 'EMEA', 'APAC'
    $services = 'Identity', 'Billing', 'Storage', 'Search'
    foreach ($day in 1..30) {
        foreach ($r in 0..2) {
            foreach ($s in 0..3) {
                [pscustomobject]@{
                    Day = '2026-11-{0:D2}' -f $day
                    Region = $regions[$r]
                    Service = $services[$s]
                    Requests = 150 + (13 * $day + 37 * $r + 19 * $s) % 110
                    Failures = ($day + $r + $s) % 7
                    LatencyMs = 20 + ($day * ($s + 1) + $r * 7) % 60
                }
            }
        }
    }
} -Content {
    New-DBMetric -Title 'Requests' -Field Requests -Aggregate Sum
    New-DBMetric -Title 'Failures' -Field Failures -Aggregate Sum
    New-DBMetric -Title 'Mean latency (ms)' -Field LatencyMs -Aggregate Average
    New-DBMetric -Title 'Daily service records'
    New-DBChart -Title 'Daily volume' -Type Area -X Day -Y Requests -Aggregate Sum
    New-DBChart -Title 'Requests by region' -Type Donut -X Region -Y Requests -Aggregate Sum
    New-DBChart -Title 'Average latency by service' -Type Bar -X Service -Y LatencyMs -Aggregate Average
    New-DBChart -Title 'Failures per day' -Type Line -X Day -Y Failures -Aggregate Sum
    New-DBTable -Title 'Service detail' -Column Day,Region,Service,Requests,Failures,LatencyMs
}
