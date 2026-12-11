# PowerShellUniversal.Dashboard

A PowerShell Universal app framework for answering questions about **one dataset**. Describe the views, not their layout or event handlers. A dashboard-wide filter or search updates every chart, metric and table; turning a table page never changes a total.

```powershell
New-DBApp -Title 'Sales' -Paging -PageSize 20 -Search -Filters Region -DataSource {
    Get-Content -LiteralPath 'C:\Reports\sales.json'
} -Content {
    New-DBMetric -Title 'Net sales' -Field Revenue -Aggregate Sum
    New-DBChart -Type Bar -X Region -Y Revenue -Aggregate Sum
    New-DBTable -Column OrderId,Region,Revenue
}
```

For example, `sales.json` could contain `[{"OrderId":1,"Region":"West","Revenue":48},{"OrderId":2,"Region":"East","Revenue":75}]`. The source can instead emit PowerShell objects, one per row. Use field names exactly as they appear in the data. Use absolute paths or PSU repository variables for file sources; relative paths resolve in the app runspace.

## Run the showcase

1. Target PSU **2027.2.0** ([app protocol](../PROTOCOL.md)) with PowerShell 7.4+. From this directory run `.\build.ps1` using Node.js 24 and npm. The resulting `output` is the module; browsers and deployed servers don't need Node or internet access.
2. Copy the **contents** of `output` into `Modules\PowerShellUniversal.Dashboard` in the PSU configuration repository on each serving node. The manifest tag and bundled `wwwroot\index.html` make it discoverable as a framework.
3. Copy the bundled [operations.ps1](examples/operations.ps1) to your PSU app scripts and register it in the app configuration, or select the framework in the app creation dialog:

   ```powershell
   New-PSUApp -Name 'Operations' -BaseUrl '/operations' -Framework 'PowerShellUniversal.Dashboard' -FilePath 'operations.ps1'
   ```

Open `/operations`. Select a region: the daily volume chart, region share and metrics recalculate together. Sort the detail table by requests, then go to the next page: only the table changes. The example needs no credentials, files or external services.

## Authoring

| Command | What it declares |
| --- | --- |
| `New-DBApp -DataSource {...} -Content {...}` | An ordered set of views on a responsive grid. Add `-Filters Region,Team` for exact-value selectors, `-Search` for case-insensitive substring search across row values, and `-Paging` for table pagers (`-PageSize`, default 25). All three controls are opt-in. |
| `New-DBChart -Type ... -X ... -Y ...` | Bar, line, area, pie, donut or scatter. Bar/line/area accept multiple Y fields; scatter requires numeric X and Y. `-Aggregate None` (default) plots rows in source order. Other reducers group by X in first-seen order. |
| `New-DBMetric -Title ...` | Matching row count, or `-Field ... -Aggregate Sum`, `Average`, `Min` or `Max`. |
| `New-DBTable -Column ...` | A full-width detail table with named columns in the declared order. Each table sorts and pages independently, **after** dashboard filters. |

```powershell
New-DBChart -Title 'Opened vs. closed' -Type Bar -X Team -Y Opened,Closed -Aggregate Sum `
    -Options @{ Stacked = $true; Colors = @('#2866AA', '#CE681E'); Legend = $true }
New-DBChart -Title 'Tickets by status' -Type Donut -X Status -Aggregate Count
New-DBChart -Title 'Cost vs. duration' -Type Scatter -X DurationMs -Y Cost
```

`Count` counts rows and takes no Y/metric field. Sum, average, min and max ignore missing and nonnumeric values (numeric strings are accepted); a group without numeric values displays no value, not zero. Pie and donut need non-negative values and a positive total. Chart options are `Colors` (hex colors), `Legend` (Boolean), and `Stacked` (Boolean, bar/area only).

## Data flow and limits

The browser bootstraps the app and connects to the PSU hub. It imports the snapshot from **one registered page endpoint**, in batches of up to 1,000 rows. The first request runs `-DataSource`; later batches read the same page's snapshot, never re-running the query. A multi-batch snapshot is released after the last batch. Static exports instead read the exported dashboard and page JSON without a hub or POST.

Once loading finishes there are **no PowerShell round trips** for filters, search, aggregation, sorting or paging. Selectors combine with AND; search narrows their result. Charts and metrics always use the full matching set, not just the visible table page. Reloading a live page takes a new snapshot. This is an import model for data that fits in server and browser memory, not a way to stream an unlimited fact table. Filter, project or aggregate large sources in PowerShell first. **Every returned field is delivered to the browser**; authorize and remove sensitive fields in the source, not with a table column list or a UI filter. Static exports contain their data.

## Why these libraries and controls

[Recharts](https://recharts.github.io/) supplies React/SVG charts; [TanStack Table](https://tanstack.com/table/v8/docs/guide/pagination) handles local sorting and pagination. [Nivo](https://nivo.rocks/bar/canvas/) is an alternative for dense canvas visualizations, but this framework focuses on grouped analytical series rather than exposing rendering primitives.

The shared field selectors follow [Power BI slicers](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualization-slicers). Grouping one dimension and reducing measures follows [Metabase's summarize model](https://www.metabase.com/docs/latest/questions/query-builder/summarizing-and-grouping). Unlike platforms that need explicit widget-to-card connections, all views here share the same records by construction.
