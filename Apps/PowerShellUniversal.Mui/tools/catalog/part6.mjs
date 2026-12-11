// Documentation for the generated New-MUI* cmdlets: Tab..Zoom.
export default {
    Tab: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI tab, a single selectable item of a Tabs component.',
        description: 'A Tab is one item of a Tabs component. Set its text with -Label and the value that Tabs reports when it is selected with -Value; without -Value the zero-based index of the tab is used. Use -Icon with -IconPosition to add an icon, -Wrapped to wrap a long label on two lines and -Disabled to prevent its selection.',
        examples: [
            {
                title: 'Icon tabs',
                description: 'Tabs with icons in the four icon positions.',
                code: `New-MUITabs -Value 0 -AriaLabel 'icon position tabs example' -Content {
    New-MUITab -Icon (New-MUIIcon -Icon 'Phone') -Label 'top'
    New-MUITab -Icon (New-MUIIcon -Icon 'Favorite') -IconPosition start -Label 'start'
    New-MUITab -Icon (New-MUIIcon -Icon 'PersonPin') -IconPosition end -Label 'end'
    New-MUITab -Icon (New-MUIIcon -Icon 'Phone') -IconPosition bottom -Label 'bottom'
}`,
            },
            {
                title: 'Wrapped labels and disabled tabs',
                description: 'Tabs with string values, a long wrapped label and a disabled tab.',
                code: `New-MUITabs -Value 'one' -AriaLabel 'wrapped label tabs example' -Content {
    New-MUITab -Value 'one' -Wrapped -Label 'New Arrivals in the Longest Text of Nonfiction that should appear in the next line'
    New-MUITab -Value 'two' -Label 'Item Two'
    New-MUITab -Value 'three' -Label 'Item Three' -Disabled
}`,
            },
        ],
    },
    Table: {
        category: 'Data display',
        synopsis: 'Creates a Material UI table that displays sets of data.',
        description: 'A table is built from TableHead, TableBody and TableFooter sections that contain TableRow components with TableCell cells, usually inside a TableContainer rendered as a Paper. Generate the rows from your data with a foreach loop inside the -Content script blocks. Use -Size small for a dense table, -StickyHeader to keep the header visible while the container scrolls and -AriaLabel to describe the table to screen readers.',
        examples: [
            {
                title: 'Basic table',
                description: 'A simple table built from an array of hashtables.',
                code: `$rows = @(
    @{ Name = 'Frozen yoghurt'; Calories = 159; Fat = 6.0; Carbs = 24 }
    @{ Name = 'Ice cream sandwich'; Calories = 237; Fat = 9.0; Carbs = 37 }
    @{ Name = 'Eclair'; Calories = 262; Fat = 16.0; Carbs = 24 }
    @{ Name = 'Cupcake'; Calories = 305; Fat = 3.7; Carbs = 67 }
    @{ Name = 'Gingerbread'; Calories = 356; Fat = 16.0; Carbs = 49 }
)
New-MUITableContainer -Component Paper -Content {
    New-MUITable -Sx @{ minWidth = 650 } -AriaLabel 'simple table' -Content {
        New-MUITableHead -Content {
            New-MUITableRow -Content {
                New-MUITableCell -Content 'Dessert (100g serving)'
                New-MUITableCell -Align right -Content 'Calories'
                New-MUITableCell -Align right -Content 'Fat (g)'
                New-MUITableCell -Align right -Content 'Carbs (g)'
            }
        }
        New-MUITableBody -Content {
            foreach ($row in $rows) {
                New-MUITableRow -Sx @{ '&:last-child td, &:last-child th' = @{ border = 0 } } -Content {
                    New-MUITableCell -Component th -Scope row -Content $row.Name
                    New-MUITableCell -Align right -Content "$($row.Calories)"
                    New-MUITableCell -Align right -Content "$($row.Fat)"
                    New-MUITableCell -Align right -Content "$($row.Carbs)"
                }
            }
        }
    }
}`,
            },
            {
                title: 'Dense table',
                description: 'A small table that fits more rows on the screen.',
                code: `New-MUITableContainer -Component Paper -Content {
    New-MUITable -Size small -AriaLabel 'a dense table' -Content {
        New-MUITableHead -Content {
            New-MUITableRow -Content {
                New-MUITableCell -Content 'Drive'
                New-MUITableCell -Align right -Content 'Size (GB)'
                New-MUITableCell -Align right -Content 'Free (GB)'
            }
        }
        New-MUITableBody -Content {
            foreach ($drive in @(@{ Name = 'C:'; Size = 512; Free = 128 }, @{ Name = 'D:'; Size = 1024; Free = 700 }, @{ Name = 'E:'; Size = 256; Free = 12 })) {
                New-MUITableRow -Content {
                    New-MUITableCell -Content $drive.Name
                    New-MUITableCell -Align right -Content "$($drive.Size)"
                    New-MUITableCell -Align right -Content "$($drive.Free)"
                }
            }
        }
    }
}`,
            },
            {
                title: 'Columns from objects',
                description: 'Builds the header and the cells from the properties of PowerShell objects.',
                code: `$services = @(
    [pscustomobject]@{ Name = 'Spooler'; Status = 'Running'; StartType = 'Automatic' }
    [pscustomobject]@{ Name = 'W32Time'; Status = 'Stopped'; StartType = 'Manual' }
    [pscustomobject]@{ Name = 'WinRM'; Status = 'Running'; StartType = 'Automatic' }
)
$columns = $services[0].PSObject.Properties.Name
New-MUITableContainer -Component Paper -Content {
    New-MUITable -Content {
        New-MUITableHead -Content {
            New-MUITableRow -Content {
                foreach ($column in $columns) { New-MUITableCell -Content $column }
            }
        }
        New-MUITableBody -Content {
            foreach ($service in $services) {
                New-MUITableRow -Hover -Content {
                    foreach ($column in $columns) { New-MUITableCell -Content "$($service.$column)" }
                }
            }
        }
    }
}`,
            },
            {
                title: 'Clickable rows',
                description: 'Each row runs a script block on the server when it is clicked.',
                code: `New-MUITableContainer -Component Paper -Content {
    New-MUITable -Content {
        New-MUITableHead -Content {
            New-MUITableRow -Content {
                New-MUITableCell -Content 'Computer'
                New-MUITableCell -Content 'Operating system'
            }
        }
        New-MUITableBody -Content {
            foreach ($computer in @(@{ Name = 'SERVER01'; OS = 'Windows Server 2025' }, @{ Name = 'WEB01'; OS = 'Ubuntu 24.04' })) {
                New-MUITableRow -Hover -Sx @{ cursor = 'pointer' } -OnClick {
                    Show-MUISnackbar -Message "Connecting to $($computer.Name)..." -Severity info
                } -Content {
                    New-MUITableCell -Content $computer.Name
                    New-MUITableCell -Content $computer.OS
                }
            }
        }
    }
}`,
            },
        ],
    },
    TableBody: {
        category: 'Data display',
        synopsis: 'Creates a Material UI table body that holds the data rows of a table.',
        description: 'TableBody groups the TableRow components that hold the data of a Table. Generate its rows from a collection with a foreach loop inside -Content, and give it an -Id to replace all its rows later with Set-MUIComponent -Content.',
        examples: [
            {
                title: 'Refresh the rows',
                description: 'A button replaces the rows of the table body with new values.',
                code: `New-MUIStack -Spacing 2 -Content {
    New-MUIButton -Variant outlined -Content 'Refresh' -OnClick {
        Set-MUIComponent -Id 'tableBodyEx1' -Content {
            foreach ($server in 'SERVER01', 'SERVER02', 'SERVER03') {
                New-MUITableRow -Content {
                    New-MUITableCell -Content $server
                    New-MUITableCell -Align right -Content "$(Get-Random -Minimum 0 -Maximum 100) %"
                }
            }
        }
    }
    New-MUITableContainer -Component Paper -Content {
        New-MUITable -Size small -Content {
            New-MUITableHead -Content {
                New-MUITableRow -Content {
                    New-MUITableCell -Content 'Server'
                    New-MUITableCell -Align right -Content 'CPU'
                }
            }
            New-MUITableBody -Id 'tableBodyEx1' -Content {
                foreach ($server in 'SERVER01', 'SERVER02', 'SERVER03') {
                    New-MUITableRow -Content {
                        New-MUITableCell -Content $server
                        New-MUITableCell -Align right -Content '0 %'
                    }
                }
            }
        }
    }
}`,
            },
        ],
    },
    TableCell: {
        category: 'Data display',
        synopsis: 'Creates a Material UI table cell.',
        description: 'TableCell is a single cell of a TableRow; inside a TableHead it renders as a header cell. Use -Align right for numbers, -Padding checkbox or none to tighten it, -Variant head, body or footer to override the style of its section, and -Component th with -Scope row for row headers. Pass HTML attributes such as colSpan and rowSpan with -Props.',
        examples: [
            {
                title: 'Spanning cells',
                description: 'An invoice that uses colSpan and rowSpan to merge cells.',
                code: `$rows = @(
    @{ Desc = 'Paperclips (Box)'; Qty = 100; Unit = 1.15 }
    @{ Desc = 'Paper (Case)'; Qty = 10; Unit = 45.99 }
    @{ Desc = 'Waste Basket'; Qty = 2; Unit = 17.99 }
)
$subtotal = ($rows | ForEach-Object { $_.Qty * $_.Unit } | Measure-Object -Sum).Sum
New-MUITableContainer -Component Paper -Content {
    New-MUITable -Sx @{ minWidth = 700 } -AriaLabel 'spanning table' -Content {
        New-MUITableHead -Content {
            New-MUITableRow -Content {
                New-MUITableCell -Align center -Props @{ colSpan = 3 } -Content 'Details'
                New-MUITableCell -Align right -Content 'Price'
            }
            New-MUITableRow -Content {
                foreach ($header in 'Desc', 'Qty.', 'Unit', 'Sum') { New-MUITableCell -Content $header }
            }
        }
        New-MUITableBody -Content {
            foreach ($row in $rows) {
                New-MUITableRow -Content {
                    foreach ($value in $row.Desc, "$($row.Qty)", $row.Unit.ToString('N2')) { New-MUITableCell -Content $value }
                    New-MUITableCell -Align right -Content ($row.Qty * $row.Unit).ToString('N2')
                }
            }
            New-MUITableRow -Content {
                New-MUITableCell -Props @{ rowSpan = 2 }
                New-MUITableCell -Props @{ colSpan = 2 } -Content 'Subtotal'
                New-MUITableCell -Align right -Content $subtotal.ToString('N2')
            }
            New-MUITableRow -Content {
                New-MUITableCell -Props @{ colSpan = 2 } -Content 'Total (incl. 7% tax)'
                New-MUITableCell -Align right -Content ($subtotal * 1.07).ToString('N2')
            }
        }
    }
}`,
            },
            {
                title: 'Styled cells',
                description: 'Header cells with a dark background and a highlighted body cell.',
                code: `$headStyle = @{ bgcolor = 'common.black'; color = 'common.white' }
New-MUITableContainer -Component Paper -Content {
    New-MUITable -Size small -Content {
        New-MUITableHead -Content {
            New-MUITableRow -Content {
                New-MUITableCell -Sx $headStyle -Content 'Job'
                New-MUITableCell -Sx $headStyle -Align right -Content 'Duration (s)'
            }
        }
        New-MUITableBody -Content {
            New-MUITableRow -Content {
                New-MUITableCell -Content 'Nightly backup'
                New-MUITableCell -Align right -Sx @{ color = 'error.main'; fontWeight = 'bold' } -Content '3600'
            }
        }
    }
}`,
            },
        ],
    },
    TableContainer: {
        category: 'Data display',
        synopsis: 'Creates a Material UI table container that wraps a table and makes it scroll.',
        description: 'TableContainer wraps a Table and adds a horizontal scroll bar when the table is wider than the page. Pass -Component Paper to place the table on a surface, and set a maxHeight in -Sx together with Table -StickyHeader to scroll long tables vertically while the header stays visible.',
        examples: [
            {
                title: 'Sticky header',
                description: 'A container with a maximum height that scrolls 50 rows under a sticky header.',
                code: `New-MUITableContainer -Component Paper -Sx @{ maxHeight = 300 } -Content {
    New-MUITable -StickyHeader -Size small -AriaLabel 'sticky table' -Content {
        New-MUITableHead -Content {
            New-MUITableRow -Content {
                New-MUITableCell -Content 'Event'
                New-MUITableCell -Align right -Content 'Time'
            }
        }
        New-MUITableBody -Content {
            foreach ($i in 1..50) {
                New-MUITableRow -Hover -Content {
                    New-MUITableCell -Content "Event $i"
                    New-MUITableCell -Align right -Content (Get-Date).AddMinutes(-$i).ToString('HH:mm')
                }
            }
        }
    }
}`,
            },
        ],
    },
    TableFooter: {
        category: 'Data display',
        synopsis: 'Creates a Material UI table footer for rows at the bottom of a table.',
        description: 'TableFooter holds the rows displayed after the TableBody of a Table, such as totals or a TablePagination. The cells inside it use the footer style unless you change their -Variant.',
        examples: [
            {
                title: 'Totals row',
                description: 'A footer row that shows the sum of a column.',
                code: `$costs = @(
    @{ Item = 'Licenses'; Cost = 1200 }
    @{ Item = 'Hosting'; Cost = 450 }
    @{ Item = 'Support'; Cost = 300 }
)
New-MUITableContainer -Component Paper -Content {
    New-MUITable -Content {
        New-MUITableHead -Content {
            New-MUITableRow -Content {
                New-MUITableCell -Content 'Item'
                New-MUITableCell -Align right -Content 'Cost'
            }
        }
        New-MUITableBody -Content {
            foreach ($cost in $costs) {
                New-MUITableRow -Content {
                    New-MUITableCell -Content $cost.Item
                    New-MUITableCell -Align right -Content $cost.Cost.ToString('C0')
                }
            }
        }
        New-MUITableFooter -Content {
            New-MUITableRow -Content {
                New-MUITableCell -Sx @{ fontWeight = 'bold' } -Content 'Total'
                New-MUITableCell -Align right -Sx @{ fontWeight = 'bold' } -Content (($costs | ForEach-Object { $_.Cost } | Measure-Object -Sum).Sum).ToString('C0')
            }
        }
    }
}`,
            },
        ],
    },
    TableHead: {
        category: 'Data display',
        synopsis: 'Creates a Material UI table head that holds the header rows of a table.',
        description: 'TableHead holds the header rows of a Table; its cells render as th elements with the header style. It can contain several rows to group columns, TableSortLabel components to sort the data, and stays visible while scrolling when the Table uses -StickyHeader.',
        examples: [
            {
                title: 'Column grouping',
                description: 'Two header rows, where the first one groups the columns of the second.',
                code: `$countries = @(
    @{ Name = 'India'; Code = 'IN'; Population = 1324171354; Size = 3287263 }
    @{ Name = 'China'; Code = 'CN'; Population = 1403500365; Size = 9596961 }
    @{ Name = 'Italy'; Code = 'IT'; Population = 60483973; Size = 301340 }
)
New-MUITableContainer -Component Paper -Content {
    New-MUITable -AriaLabel 'column grouping' -Content {
        New-MUITableHead -Content {
            New-MUITableRow -Content {
                New-MUITableCell -Align center -Props @{ colSpan = 2 } -Content 'Country'
                New-MUITableCell -Align center -Props @{ colSpan = 2 } -Content 'Details'
            }
            New-MUITableRow -Content {
                New-MUITableCell -Content 'Name'
                New-MUITableCell -Content 'ISO Code'
                New-MUITableCell -Align right -Content 'Population'
                New-MUITableCell -Align right -Content 'Size (sq km)'
            }
        }
        New-MUITableBody -Content {
            foreach ($country in $countries) {
                New-MUITableRow -Content {
                    New-MUITableCell -Content $country.Name
                    New-MUITableCell -Content $country.Code
                    New-MUITableCell -Align right -Content $country.Population.ToString('N0')
                    New-MUITableCell -Align right -Content $country.Size.ToString('N0')
                }
            }
        }
    }
}`,
            },
        ],
    },
    TablePagination: {
        category: 'Data display',
        synopsis: 'Creates a Material UI table pagination control that pages through the rows of a table.',
        description: 'TablePagination shows which rows are displayed and lets the user change the page and the number of rows per page. Set -Count to the total number of rows, -Page (zero-based) and -RowsPerPage for the initial state and -RowsPerPageOptions for the choices; the client tracks the page and the rows per page. Use -OnPageChange ($EventData is the new page) and -OnRowsPerPageChange ($EventData is the new number of rows) to load the matching rows on the server.',
        examples: [
            {
                title: 'Basic pagination',
                description: 'A standalone pagination control rendered as a div.',
                code: `New-MUITablePagination -Component div -Count 100 -Page 2 -RowsPerPage 10 -OnPageChange {
    Show-MUISnackbar -Message "Showing page $($EventData + 1)"
}`,
            },
            {
                title: 'Paginated table',
                description: 'Replaces the rows of the table body when the page or the page size changes.',
                code: `$rows = foreach ($i in 1..23) { @{ Name = 'SERVER{0:D2}' -f $i; Cpu = $i * 37 % 100 } }
New-MUIPaper -Content {
    New-MUITableContainer -Content {
        New-MUITable -Size small -Content {
            New-MUITableHead -Content {
                New-MUITableRow -Content { New-MUITableCell -Content 'Server'; New-MUITableCell -Align right -Content 'CPU (%)' }
            }
            New-MUITableBody -Id 'tablePaginationEx2Body' -Content {
                foreach ($row in $rows[0..4]) {
                    New-MUITableRow -Content { New-MUITableCell -Content $row.Name; New-MUITableCell -Align right -Content "$($row.Cpu)" }
                }
            }
        }
    }
    New-MUITablePagination -Id 'tablePaginationEx2' -Component div -Count $rows.Count -Page 0 -RowsPerPage 5 -RowsPerPageOptions @(5, 10, 25) -OnPageChange {
        $size = Get-MUIComponent -Id 'tablePaginationEx2' -Property rowsPerPage
        $pageRows = $rows | Select-Object -Skip ($EventData * $size) -First $size
        Set-MUIComponent -Id 'tablePaginationEx2Body' -Content {
            foreach ($row in $pageRows) {
                New-MUITableRow -Content { New-MUITableCell -Content $row.Name; New-MUITableCell -Align right -Content "$($row.Cpu)" }
            }
        }
    } -OnRowsPerPageChange {
        Set-MUIComponent -Id 'tablePaginationEx2' -Properties @{ page = 0 }
        Set-MUIComponent -Id 'tablePaginationEx2Body' -Content {
            foreach ($row in ($rows | Select-Object -First $EventData)) {
                New-MUITableRow -Content { New-MUITableCell -Content $row.Name; New-MUITableCell -Align right -Content "$($row.Cpu)" }
            }
        }
    }
}`,
            },
        ],
    },
    TableRow: {
        category: 'Data display',
        synopsis: 'Creates a Material UI table row.',
        description: 'TableRow is a row of a TableHead, TableBody or TableFooter and contains TableCell components. Use -Hover to highlight it under the mouse, -Selected to show it as selected and -OnClick to run a script block on the server when the user clicks it.',
        examples: [
            {
                title: 'Selectable rows',
                description: 'Clicking a row toggles its selected state from the server.',
                code: `New-MUITableContainer -Component Paper -Content {
    New-MUITable -Size small -Content {
        New-MUITableHead -Content {
            New-MUITableRow -Content {
                New-MUITableCell -Content 'Job'
                New-MUITableCell -Content 'Status'
            }
        }
        New-MUITableBody -Content {
            foreach ($job in 'Backup', 'Cleanup', 'Report') {
                $rowId = 'tableRowEx1' + $job
                New-MUITableRow -Id $rowId -Hover -Sx @{ cursor = 'pointer' } -OnClick {
                    $selected = Get-MUIComponent -Id $rowId -Property selected
                    Set-MUIComponent -Id $rowId -Properties @{ selected = -not $selected }
                } -Content {
                    New-MUITableCell -Content $job
                    New-MUITableCell -Content 'Completed'
                }
            }
        }
    }
}`,
            },
            {
                title: 'Striped rows',
                description: 'Shades every other row with an sx selector.',
                code: `New-MUITableContainer -Component Paper -Content {
    New-MUITable -Size small -Content {
        New-MUITableBody -Content {
            foreach ($i in 1..6) {
                New-MUITableRow -Sx @{ '&:nth-of-type(odd)' = @{ backgroundColor = 'action.hover' } } -Content {
                    New-MUITableCell -Content "Row $i"
                    New-MUITableCell -Align right -Content "$($i * 10)"
                }
            }
        }
    }
}`,
            },
        ],
    },
    TableSortLabel: {
        category: 'Data display',
        synopsis: 'Creates a Material UI table sort label that shows and changes the sort order of a column.',
        description: 'TableSortLabel is a button placed in a header cell that shows the sort direction of its column. Set -Active on the sorted column and -Direction asc or desc, then use -OnClick to sort the rows on the server and update the label with Set-MUIComponent. Also set -SortDirection on the TableCell for accessibility, and use -HideSortIcon to hide the arrow on inactive columns.',
        examples: [
            {
                title: 'Sorting',
                description: 'Clicking the column header flips the direction and sorts the rows on the server.',
                code: `$rows = @(
    [pscustomobject]@{ Name = 'Cupcake'; Calories = 305 }
    [pscustomobject]@{ Name = 'Donut'; Calories = 452 }
    [pscustomobject]@{ Name = 'Eclair'; Calories = 262 }
    [pscustomobject]@{ Name = 'Frozen yoghurt'; Calories = 159 }
)
New-MUITableContainer -Component Paper -Content {
    New-MUITable -Size small -Content {
        New-MUITableHead -Content {
            New-MUITableRow -Content {
                New-MUITableCell -Content 'Dessert'
                New-MUITableCell -Id 'tableSortLabelEx1Cell' -Align right -SortDirection 'asc' -Content {
                    New-MUITableSortLabel -Id 'tableSortLabelEx1' -Active -Direction asc -Content 'Calories' -OnClick {
                        $current = Get-MUIComponent -Id 'tableSortLabelEx1' -Property direction
                        $direction = if ($current -eq 'asc') { 'desc' } else { 'asc' }
                        Set-MUIComponent -Id 'tableSortLabelEx1' -Properties @{ direction = $direction }
                        Set-MUIComponent -Id 'tableSortLabelEx1Cell' -Properties @{ sortDirection = $direction }
                        $sorted = $rows | Sort-Object Calories -Descending:($direction -eq 'desc')
                        Set-MUIComponent -Id 'tableSortLabelEx1Body' -Content {
                            foreach ($row in $sorted) {
                                New-MUITableRow -Content { New-MUITableCell -Content $row.Name; New-MUITableCell -Align right -Content "$($row.Calories)" }
                            }
                        }
                    }
                }
            }
        }
        New-MUITableBody -Id 'tableSortLabelEx1Body' -Content {
            foreach ($row in ($rows | Sort-Object Calories)) {
                New-MUITableRow -Content { New-MUITableCell -Content $row.Name; New-MUITableCell -Align right -Content "$($row.Calories)" }
            }
        }
    }
}`,
            },
        ],
    },
    Tabs: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI tabs bar that switches between related views.',
        description: 'Tabs organize related content into views at the same level of hierarchy, with one Tab per view. The client tracks the selected tab, which starts at -Value and is passed to -OnChange in $EventData, so a server script block can swap the visible panel with Set-MUIComponent. Use -Variant scrollable or fullWidth, -Centered, -Orientation vertical, and -TextColor and -IndicatorColor to change the layout and colors.',
        examples: [
            {
                title: 'Basic tabs',
                description: 'Replaces the content of the panel below the tabs when the selection changes.',
                code: `New-MUIBox -Sx @{ width = '100%' } -Content {
    New-MUIBox -Sx @{ borderBottom = 1; borderColor = 'divider' } -Content {
        New-MUITabs -Value 'one' -AriaLabel 'basic tabs example' -OnChange {
            $text = switch ($EventData) {
                'one' { 'Item One' }
                'two' { 'Item Two' }
                'three' { 'Item Three' }
            }
            Set-MUIComponent -Id 'tabsEx1Panel' -Content (New-MUITypography -Content $text)
        } -Content {
            New-MUITab -Value 'one' -Label 'Item One'
            New-MUITab -Value 'two' -Label 'Item Two'
            New-MUITab -Value 'three' -Label 'Item Three'
        }
    }
    New-MUIBox -Id 'tabsEx1Panel' -Sx @{ p = 3 } -Content {
        New-MUITypography -Content 'Item One'
    }
}`,
            },
            {
                title: 'Panels that keep their state',
                description: 'Every panel is rendered once and hidden or shown with its hidden attribute, so the fields keep their values.',
                code: `New-MUIBox -Content {
    New-MUITabs -Value 'General' -OnChange {
        foreach ($name in 'General', 'Security', 'Logging') {
            Set-MUIComponent -Id ('tabsEx2' + $name) -Properties @{ hidden = ($name -ne $EventData) }
        }
    } -Content {
        New-MUITab -Value 'General' -Label 'General'
        New-MUITab -Value 'Security' -Label 'Security'
        New-MUITab -Value 'Logging' -Label 'Logging'
    }
    New-MUIBox -Id 'tabsEx2General' -Sx @{ p = 3 } -Content {
        New-MUITextbox -Label 'Computer name' -DefaultValue 'SERVER01'
    }
    New-MUIBox -Id 'tabsEx2Security' -Props @{ hidden = $true } -Sx @{ p = 3 } -Content {
        New-MUIFormControlLabel -Label 'Require HTTPS' -Control (New-MUISwitch -DefaultChecked)
    }
    New-MUIBox -Id 'tabsEx2Logging' -Props @{ hidden = $true } -Sx @{ p = 3 } -Content {
        New-MUITextbox -Label 'Retention (days)' -Type number -DefaultValue 30
    }
}`,
            },
            {
                title: 'Scrollable tabs',
                description: 'Scroll buttons appear when the tabs do not fit, also on mobile devices.',
                code: `New-MUIBox -Sx @{ maxWidth = 480; bgcolor = 'background.paper' } -Content {
    New-MUITabs -Value 0 -Variant scrollable -ScrollButtons 'auto' -AllowScrollButtonsMobile -AriaLabel 'scrollable auto tabs example' -Content {
        foreach ($i in 1..7) {
            New-MUITab -Label "Item $i"
        }
    }
}`,
            },
            {
                title: 'Vertical tabs',
                description: 'Vertical tabs with the secondary color next to their panel.',
                code: `New-MUIBox -Sx @{ flexGrow = 1; bgcolor = 'background.paper'; display = 'flex'; height = 224 } -Content {
    New-MUITabs -Orientation vertical -Variant scrollable -Value 0 -TextColor secondary -IndicatorColor secondary -Sx @{ borderRight = 1; borderColor = 'divider' } -OnChange {
        Set-MUIComponent -Id 'tabsEx4Panel' -Content "Item $($EventData + 1)"
    } -Content {
        foreach ($i in 1..5) {
            New-MUITab -Label "Item $i"
        }
    }
    New-MUIBox -Id 'tabsEx4Panel' -Sx @{ p = 3 } -Content 'Item 1'
}`,
            },
        ],
    },
    TextareaAutosize: {
        category: 'Utils',
        synopsis: 'Creates a Material UI textarea that grows with its content.',
        description: 'TextareaAutosize is an unstyled textarea whose height follows the text that it contains. Use -MinRows and -MaxRows to limit its height, -Placeholder for the hint and -Style to size it, since it has no -Sx parameter. For a Material styled multiline input, use New-MUITextField -Multiline instead.',
        examples: [
            {
                title: 'Empty textarea',
                description: 'A textarea that starts with one row and grows as the user types.',
                code: `New-MUITextareaAutosize -AriaLabel 'empty textarea' -Placeholder 'Empty' -Style @{ width = 200 }`,
            },
            {
                title: 'Minimum and maximum height',
                description: 'Starts with three rows, grows up to six and counts the characters on the server.',
                code: `New-MUIStack -Spacing 1 -Content {
    New-MUITextareaAutosize -AriaLabel 'notes' -MinRows 3 -MaxRows 6 -Placeholder 'Release notes' -Style @{ width = 300 } -OnChange {
        Set-MUIComponent -Id 'textareaAutosizeEx2Count' -Content "$($EventData.Length) characters"
    }
    New-MUITypography -Id 'textareaAutosizeEx2Count' -Variant caption -Content '0 characters'
}`,
            },
        ],
    },
    TextField: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI text field that lets users enter and edit text.',
        description: 'New-MUITextField, also available as New-MUITextbox, renders a complete form control with a label, an input and helper text. Use -Label, -HelperText and -Variant (outlined, filled or standard), -Type for password, number, date and time inputs, -Multiline with -Rows or -MaxRows for long text, and -Select with MenuItem children for a drop-down list. The client tracks the value: -OnChange receives the new value in $EventData and Get-MUIComponent -Property value reads it at any time.',
        examples: [
            {
                title: 'Basic text fields',
                description: 'The outlined, filled and standard variants.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUITextbox -Label 'Outlined' -Variant outlined
    New-MUITextbox -Label 'Filled' -Variant filled
    New-MUITextbox -Label 'Standard' -Variant standard
}`,
            },
            {
                title: 'Form props',
                description: 'Required, disabled, password, read-only, number and error fields.',
                code: `New-MUIStack -Spacing 2 -Sx @{ width = 300 } -Content {
    New-MUITextbox -Required -Label 'Required' -DefaultValue 'Hello World'
    New-MUITextbox -Disabled -Label 'Disabled' -DefaultValue 'Hello World'
    New-MUITextbox -Type password -Label 'Password' -AutoComplete 'current-password'
    New-MUITextbox -Label 'Read only' -DefaultValue 'Hello World' -SlotProps @{ input = @{ readOnly = $true } }
    New-MUITextbox -Type number -Label 'Number' -DefaultValue 42
    New-MUITextbox -Error -Label 'Error' -DefaultValue 'Hello World' -HelperText 'Incorrect entry.'
}`,
            },
            {
                title: 'Multiline and select',
                description: 'A growing multiline field and a select field built from MenuItem components.',
                code: `New-MUIStack -Spacing 2 -Sx @{ width = 300 } -Content {
    New-MUITextbox -Label 'Multiline' -Multiline -MaxRows 4 -DefaultValue 'Default value'
    New-MUITextbox -Label 'Comments' -Multiline -Rows 4 -Placeholder 'Placeholder'
    New-MUITextbox -Select -Label 'Currency' -DefaultValue 'EUR' -HelperText 'Please select your currency' -OnChange {
        Show-MUISnackbar -Message "Currency changed to $EventData"
    } -Content {
        foreach ($currency in 'USD', 'EUR', 'BTC', 'JPY') {
            New-MUIMenuItem -Props @{ value = $currency } -Content $currency
        }
    }
}`,
            },
            {
                title: 'Dates and times',
                description: 'Native date, time and date-time inputs with a shrunk label, read from the server.',
                code: `New-MUIStack -Spacing 2 -Sx @{ width = 300 } -Content {
    New-MUITextbox -Id 'textFieldEx4Date' -Type date -Label 'Date' -SlotProps @{ inputLabel = @{ shrink = $true } }
    New-MUITextbox -Id 'textFieldEx4Time' -Type time -Label 'Time' -DefaultValue '07:30' -SlotProps @{ inputLabel = @{ shrink = $true } }
    New-MUITextbox -Type 'datetime-local' -Label 'Next run' -SlotProps @{ inputLabel = @{ shrink = $true } } -OnChange {
        Show-MUISnackbar -Message "Next run: $EventData"
    }
    New-MUIButton -Variant contained -Content 'Schedule' -OnClick {
        $date = Get-MUIComponent -Id 'textFieldEx4Date' -Property value
        $time = Get-MUIComponent -Id 'textFieldEx4Time' -Property value
        Show-MUISnackbar -Message "Scheduled on $date at $time" -Severity success
    }
}`,
            },
        ],
    },
    ToggleButton: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI toggle button that can be switched on and off.',
        description: 'A ToggleButton is a button with a selected state, usually placed in a ToggleButtonGroup that reports its -Value. It can also be used on its own: set -Selected for the initial state and handle -OnChange; the client tracks the selected state. Use -Color, -Size and -Disabled to change its appearance.',
        examples: [
            {
                title: 'Standalone toggle button',
                description: 'A single toggle button whose state is read on the server.',
                code: `New-MUIToggleButton -Id 'toggleButtonEx1' -Value 'check' -AriaLabel 'check' -OnChange {
    $selected = Get-MUIComponent -Id 'toggleButtonEx1' -Property selected
    Show-MUISnackbar -Message "Selected: $selected"
} -Content {
    New-MUIIcon -Icon 'Check'
}`,
            },
            {
                title: 'Color, size and disabled',
                description: 'A selected primary button, a small button and a disabled button.',
                code: `New-MUIStack -Direction row -Spacing 1 -Content {
    New-MUIToggleButton -Value 'bold' -Selected -Color primary -AriaLabel 'bold' -Content (New-MUIIcon -Icon 'FormatBold')
    New-MUIToggleButton -Value 'italic' -Size small -AriaLabel 'italic' -Content (New-MUIIcon -Icon 'FormatItalic')
    New-MUIToggleButton -Value 'underlined' -Disabled -AriaLabel 'underlined' -Content (New-MUIIcon -Icon 'FormatUnderlined')
}`,
            },
        ],
    },
    ToggleButtonGroup: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI toggle button group that groups related toggle buttons.',
        description: 'ToggleButtonGroup groups related ToggleButton components. With -Exclusive only one button can be selected and the value is the -Value of that button (or $null when it is deselected); otherwise the value is an array of the selected values. The client tracks the value, which starts at -Value and is passed to -OnChange in $EventData. Use -Orientation vertical, -Size, -Color and -FullWidth to change its layout.',
        examples: [
            {
                title: 'Exclusive selection',
                description: 'Only one alignment can be selected at a time.',
                code: `New-MUIToggleButtonGroup -Value 'left' -Exclusive -AriaLabel 'text alignment' -OnChange {
    if ($null -eq $EventData) {
        Show-MUISnackbar -Message 'No alignment selected'
    }
    else {
        Show-MUISnackbar -Message "Alignment: $EventData"
    }
} -Content {
    New-MUIToggleButton -Value 'left' -AriaLabel 'left aligned' -Content (New-MUIIcon -Icon 'FormatAlignLeft')
    New-MUIToggleButton -Value 'center' -AriaLabel 'centered' -Content (New-MUIIcon -Icon 'FormatAlignCenter')
    New-MUIToggleButton -Value 'right' -AriaLabel 'right aligned' -Content (New-MUIIcon -Icon 'FormatAlignRight')
    New-MUIToggleButton -Value 'justify' -AriaLabel 'justified' -Disabled -Content (New-MUIIcon -Icon 'FormatAlignJustify')
}`,
            },
            {
                title: 'Multiple selection',
                description: 'Several formats can be selected and are read with Get-MUIComponent.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUIToggleButtonGroup -Id 'toggleButtonGroupEx2' -Value @('bold', 'italic') -AriaLabel 'text formatting' -Content {
        New-MUIToggleButton -Value 'bold' -AriaLabel 'bold' -Content (New-MUIIcon -Icon 'FormatBold')
        New-MUIToggleButton -Value 'italic' -AriaLabel 'italic' -Content (New-MUIIcon -Icon 'FormatItalic')
        New-MUIToggleButton -Value 'underlined' -AriaLabel 'underlined' -Content (New-MUIIcon -Icon 'FormatUnderlined')
    }
    New-MUIButton -Content 'Show formats' -OnClick {
        $formats = Get-MUIComponent -Id 'toggleButtonGroupEx2' -Property value
        Show-MUISnackbar -Message ('Formats: ' + ($formats -join ', '))
    }
}`,
            },
            {
                title: 'Size and color',
                description: 'Small and large groups, and a group with the primary color.',
                code: `New-MUIStack -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
    foreach ($size in 'small', 'medium', 'large') {
        New-MUIToggleButtonGroup -Size $size -Color primary -Exclusive -Value 'web' -AriaLabel ($size + ' sizes') -Content {
            New-MUIToggleButton -Value 'web' -Content 'Web'
            New-MUIToggleButton -Value 'android' -Content 'Android'
            New-MUIToggleButton -Value 'ios' -Content 'iOS'
        }
    }
}`,
            },
            {
                title: 'Vertical buttons',
                description: 'A vertical group of view modes.',
                code: `New-MUIToggleButtonGroup -Orientation vertical -Exclusive -Value 'list' -AriaLabel 'view mode' -Content {
    New-MUIToggleButton -Value 'list' -AriaLabel 'list' -Content (New-MUIIcon -Icon 'ViewList')
    New-MUIToggleButton -Value 'module' -AriaLabel 'module' -Content (New-MUIIcon -Icon 'ViewModule')
    New-MUIToggleButton -Value 'quilt' -AriaLabel 'quilt' -Content (New-MUIIcon -Icon 'ViewQuilt')
}`,
            },
        ],
    },
    Toolbar: {
        category: 'Surfaces',
        synopsis: 'Creates a Material UI toolbar that lays out a row of titles and actions.',
        description: 'A Toolbar arranges its children in a horizontal row with the standard height and padding, and is normally placed inside an AppBar or above a table. Use -Variant dense for a compact toolbar and -DisableGutters to remove the padding on the sides.',
        examples: [
            {
                title: 'Table toolbar',
                description: 'A title and a filter button above the content of a Paper.',
                code: `New-MUIPaper -Content {
    New-MUIToolbar -Content {
        New-MUITypography -Variant h6 -Component div -Sx @{ flex = '1 1 100%' } -Content 'Nutrition'
        New-MUITooltip -Title 'Filter list' -Content {
            New-MUIIconButton -AriaLabel 'filter list' -OnClick { Show-MUISnackbar -Message 'Filter clicked' } -Content {
                New-MUIIcon -Icon 'FilterList'
            }
        }
    }
}`,
            },
            {
                title: 'Dense toolbar without gutters',
                description: 'A compact toolbar whose content touches the edges of the app bar.',
                code: `New-MUIAppBar -Position static -Content {
    New-MUIToolbar -Variant dense -DisableGutters -Content {
        New-MUIIconButton -Color inherit -AriaLabel 'menu' -Content (New-MUIIcon -Icon 'Menu')
        New-MUITypography -Variant h6 -Color inherit -Component div -Content 'Photos'
    }
}`,
            },
        ],
    },
    Tooltip: {
        category: 'Data display',
        synopsis: 'Creates a Material UI tooltip that displays informative text on hover, focus or tap.',
        description: 'A tooltip shows a short label when users hover over, focus or tap the component placed in -Content. Set the text with -Title, which also accepts components, position it with -Placement and add an arrow with -Arrow. Use -EnterDelay and -LeaveDelay (in milliseconds) to time it and -FollowCursor to make it follow the mouse.',
        examples: [
            {
                title: 'Basic tooltip',
                description: 'An icon button with a tooltip.',
                code: `New-MUITooltip -Title 'Delete' -Content {
    New-MUIIconButton -AriaLabel 'delete' -OnClick { Show-MUISnackbar -Message 'Deleted' -Severity warning } -Content {
        New-MUIIcon -Icon 'Delete'
    }
}`,
            },
            {
                title: 'Positioned tooltips',
                description: 'Tooltips in several placements around their buttons.',
                code: `New-MUIStack -Spacing 1 -Sx @{ alignItems = 'center' } -Content {
    New-MUIStack -Direction row -Spacing 1 -Content {
        foreach ($placement in 'top-start', 'top', 'top-end') {
            New-MUITooltip -Title 'Add' -Placement $placement -Content (New-MUIButton -Content $placement)
        }
    }
    New-MUIStack -Direction row -Spacing 1 -Content {
        foreach ($placement in 'left', 'right') {
            New-MUITooltip -Title 'Add' -Placement $placement -Content (New-MUIButton -Content $placement)
        }
    }
    New-MUIStack -Direction row -Spacing 1 -Content {
        foreach ($placement in 'bottom-start', 'bottom', 'bottom-end') {
            New-MUITooltip -Title 'Add' -Placement $placement -Content (New-MUIButton -Content $placement)
        }
    }
}`,
            },
            {
                title: 'Arrow, delays and cursor',
                description: 'A tooltip with an arrow, one with delays and one that follows the mouse.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUITooltip -Title 'Add' -Arrow -Content (New-MUIButton -Content 'Arrow')
    New-MUITooltip -Title 'Add' -EnterDelay 500 -LeaveDelay 200 -Content (New-MUIButton -Content '[500ms, 200ms]')
    New-MUITooltip -Title 'You do not have permission to do this' -FollowCursor -Content {
        New-MUIBox -Sx @{ bgcolor = 'text.disabled'; color = 'background.paper'; p = 2 } -Content 'Disabled action'
    }
}`,
            },
            {
                title: 'Rich content',
                description: 'A title made of several components, attached to a disabled button through a span.',
                code: `New-MUITooltip -Arrow -Placement right -Title {
    New-MUITypography -Color inherit -Variant subtitle2 -Content 'Maintenance mode'
    New-MUITypography -Variant body2 -Content 'Jobs cannot be started until maintenance ends.'
} -Content {
    New-MUIElement -Tag span -Content {
        New-MUIButton -Variant contained -Disabled -Content 'Run job'
    }
}`,
            },
        ],
    },
    Typography: {
        category: 'Data display',
        synopsis: 'Creates Material UI typography that displays text with the theme type scale.',
        description: 'Typography displays text in one of the styles of the theme. Use -Variant to choose a style (h1 to h6, subtitle1, subtitle2, body1, body2, button, caption or overline) and -Component to change the rendered HTML element without changing the style. Use -GutterBottom, -NoWrap, -Align and -Color for spacing, truncation, alignment and color.',
        examples: [
            {
                title: 'Variants',
                description: 'Every type style of the default theme.',
                code: `New-MUIBox -Sx @{ width = '100%'; maxWidth = 500 } -Content {
    foreach ($variant in 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'subtitle1', 'subtitle2', 'body1', 'body2') {
        New-MUITypography -Variant $variant -GutterBottom -Content $variant
    }
    New-MUITypography -Variant button -Sx @{ display = 'block' } -GutterBottom -Content 'button text'
    New-MUITypography -Variant caption -Sx @{ display = 'block' } -GutterBottom -Content 'caption text'
    New-MUITypography -Variant overline -Sx @{ display = 'block' } -GutterBottom -Content 'overline text'
}`,
            },
            {
                title: 'Semantic elements and colors',
                description: 'Changes the HTML element independently of the style and uses theme colors.',
                code: `New-MUIStack -Spacing 1 -Content {
    New-MUITypography -Variant h6 -Component h1 -Content 'An h1 element styled as h6'
    New-MUITypography -Color primary -Content 'Primary text'
    New-MUITypography -Color 'text.secondary' -Content 'Secondary text'
    New-MUITypography -Color error -Content 'Error text'
}`,
            },
            {
                title: 'Truncation and alignment',
                description: 'Long text that ends with an ellipsis, and centered text.',
                code: `New-MUIBox -Sx @{ width = 250 } -Content {
    New-MUITypography -NoWrap -Content 'This long sentence is truncated with an ellipsis because it does not fit.'
    New-MUITypography -Align center -Variant body2 -Content 'Centered text'
}`,
            },
            {
                title: 'Update text from the server',
                description: 'A button replaces the text of a typography component.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
    New-MUIButton -Variant outlined -Content 'Refresh' -OnClick {
        Set-MUIComponent -Id 'typographyEx4' -Content ('Last refreshed at ' + (Get-Date).ToString('T'))
    }
    New-MUITypography -Id 'typographyEx4' -Variant body2 -Content 'Never refreshed'
}`,
            },
        ],
    },
    Zoom: {
        category: 'Transitions',
        synopsis: 'Creates a Material UI zoom transition that expands its child from the center.',
        description: 'Zoom grows its child from the center when -In is set and shrinks it when -In is cleared. Toggle it from the server with Set-MUIComponent -Properties @{ in = $true }. Use -Timeout to change the duration, -Style @{ transitionDelay = ... } to stagger several transitions and -UnmountOnExit to remove the child once it is hidden.',
        examples: [
            {
                title: 'Zoom with a delay',
                description: 'A switch shows two papers; the second one starts 500 milliseconds later.',
                code: `New-MUIBox -Sx @{ height = 180 } -Content {
    New-MUIFormControlLabel -Label 'Show' -Control (New-MUISwitch -OnChange {
        Set-MUIComponent -Id 'zoomEx1First' -Properties @{ in = $EventData }
        Set-MUIComponent -Id 'zoomEx1Second' -Properties @{ in = $EventData }
    })
    New-MUIStack -Direction row -Spacing 2 -Content {
        New-MUIZoom -Id 'zoomEx1First' -Content {
            New-MUIPaper -Elevation 4 -Sx @{ width = 100; height = 100 } -Content 'First'
        }
        New-MUIZoom -Id 'zoomEx1Second' -Style @{ transitionDelay = '500ms' } -Content {
            New-MUIPaper -Elevation 4 -Sx @{ width = 100; height = 100 } -Content 'Second'
        }
    }
}`,
            },
            {
                title: 'Zoom a floating action button',
                description: 'Shows and hides a button with custom enter and exit durations.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center'; height = 80 } -Content {
    New-MUIButton -Variant outlined -Content 'Toggle' -OnClick {
        $visible = Get-MUIComponent -Id 'zoomEx2' -Property in
        Set-MUIComponent -Id 'zoomEx2' -Properties @{ in = -not $visible }
    }
    New-MUIZoom -Id 'zoomEx2' -In -UnmountOnExit -Timeout @{ enter = 500; exit = 200 } -Content {
        New-MUIFab -Color primary -AriaLabel 'add' -Content (New-MUIIcon -Icon 'Add')
    }
}`,
            },
        ],
    },
};
