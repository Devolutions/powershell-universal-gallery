# Live documentation for the PowerShellUniversal.Mui app framework.
#
# Register it as an app that uses this framework:
#   New-PSUApp -Name 'MUI Docs' -BaseUrl '/mui' -FilePath 'index.ps1' -Framework 'PowerShellUniversal.Mui'
#
# Page content and event handlers run in endpoint runspaces, which receive the functions defined
# here but not $PSScriptRoot. Every helper therefore looks its data up at run time, and every
# helper parameter and variable starts with Docs so that example handlers never capture one by accident.

if (-not (Get-Module -Name PowerShellUniversal.Mui)) {
    $DocsManifest = if ($PSScriptRoot) { Join-Path (Join-Path $PSScriptRoot '..') 'PowerShellUniversal.Mui.psd1' }
    if ($DocsManifest -and (Test-Path -LiteralPath $DocsManifest)) {
        Import-Module -Name $DocsManifest -WarningAction SilentlyContinue
    }
    else {
        Import-Module -Name PowerShellUniversal.Mui -WarningAction SilentlyContinue
    }
}

function Get-DocsCatalog {
    if (-not $global:MUIDocsCatalog) {
        $DocsModuleBase = (Get-Module -Name PowerShellUniversal.Mui | Select-Object -First 1).ModuleBase
        $DocsCatalogPath = Join-Path (Join-Path $DocsModuleBase 'Data') 'catalog.json'
        $global:MUIDocsCatalog = Get-Content -LiteralPath $DocsCatalogPath -Raw | ConvertFrom-Json
    }

    $global:MUIDocsCatalog
}

function ConvertTo-DocsSlug {
    param([string] $DocsText)

    ($DocsText.ToLowerInvariant() -replace '[^a-z0-9]+', '-').Trim('-')
}

function Get-DocsComponent {
    param([string] $DocsName)

    (Get-DocsCatalog).components | Where-Object { $_.name -eq $DocsName } | Select-Object -First 1
}

function Get-DocsComponentUrl {
    param([string] $DocsName)

    "/components/$($DocsName.ToLowerInvariant())"
}

function Get-DocsCategoryUrl {
    param([string] $DocsCategory)

    "/category/$(ConvertTo-DocsSlug -DocsText $DocsCategory)"
}

function Get-DocsCategoryInfo {
    param([string] $DocsCategory)

    $DocsInfo = @{
        'Inputs'       = @{ Icon = 'Input'; Summary = 'Buttons, text fields, selection controls, sliders and the other components that collect input.' }
        'Data display' = @{ Icon = 'TableChart'; Summary = 'Typography, icons, lists, tables, chips, avatars, badges and tooltips.' }
        'Feedback'     = @{ Icon = 'Feedback'; Summary = 'Alerts, dialogs, snackbars, progress indicators, skeletons and backdrops.' }
        'Surfaces'     = @{ Icon = 'Layers'; Summary = 'Cards, papers, accordions, app bars and toolbars that group content.' }
        'Navigation'   = @{ Icon = 'Explore'; Summary = 'Tabs, menus, drawers, breadcrumbs, links, pagination, steppers and speed dials.' }
        'Layout'       = @{ Icon = 'ViewQuilt'; Summary = 'Box, Container, Grid, Stack and image lists that arrange content.' }
        'Utils'        = @{ Icon = 'Build'; Summary = 'Modals, popovers, poppers, portals, baselines, global styles and click-away listeners.' }
        'Transitions'  = @{ Icon = 'Animation'; Summary = 'Collapse, Fade, Grow, Slide and Zoom animations.' }
    }

    $DocsInfo[$DocsCategory]
}

function Get-DocsGuides {
    @(
        @{
            Name     = 'Getting started'
            Slug     = 'getting-started'
            Icon     = 'Web'
            Summary  = 'Create an app, add pages and navigation, and handle events on the server.'
            Intro    = @(
                'PowerShellUniversal.Mui is a PowerShell Universal app framework built on Material UI 9 and React 19. Every Material UI component is a New-MUI* cmdlet, and every prop of the component is a parameter of the cmdlet.'
                'An app is a script that returns New-MUIApp. Pass it content for a single-page app, or pass pages created with New-MUIPage. The navigation is built from the pages, or from New-MUINavigationItem when you want to arrange it yourself.'
                'Parameters that start with On, such as -OnClick and -OnChange, take script blocks that run on the server when the event fires. The value that the browser sends is in $EventData. Variables that a handler uses are captured when the component is created, so a handler created in a loop keeps the value of its iteration.'
            )
            Extra    = 'New-DocsGettingStarted'
            Commands = @(
                @{ Name = 'New-MUIApp'; AllCodeOnly = $true }
                @{ Name = 'New-MUIPage'; AllCodeOnly = $true }
                @{ Name = 'New-MUINavigationItem'; AllCodeOnly = $true }
            )
        }
        @{
            Name     = 'Theming'
            Slug     = 'theming'
            Icon     = 'Palette'
            Summary  = 'Change colors, shape, spacing and typography when the app starts or while it runs.'
            Intro    = @(
                'Pass a theme to New-MUIApp -Theme. New-MUITheme builds one from a few colors and settings: the primary and secondary colors, the status colors, backgrounds, fonts, the corner radius and spacing. Light and dark color schemes are both generated, and users switch between them with the toggle in the app bar.'
                'When you need more, New-MUITheme takes -Typography and -Components hashtables, and -Advanced takes any Material UI theme options, merged over everything else. The keys are the JavaScript names from the Material UI theming documentation.'
                'Set-MUITheme changes the theme of a running app from an event handler. The change lasts until the page is reloaded or Reset-MUITheme runs; store the choice with Set-MUILocalStorage to keep it.'
            )
            Extra    = 'New-DocsThemePlayground'
            Commands = @(
                @{ Name = 'New-MUITheme'; AllCodeOnly = $true }
                @{ Name = 'Set-MUITheme' }
                @{ Name = 'Get-MUITheme' }
                @{ Name = 'Reset-MUITheme' }
                @{ Name = 'Set-MUIColorScheme' }
                @{ Name = 'Get-MUIColorScheme' }
                @{ Name = 'New-MUIColorSchemeToggle' }
            )
        }
        @{
            Name     = 'Context providers'
            Slug     = 'context-providers'
            Icon     = 'AccountTree'
            Summary  = 'Scope a theme, default props, a locale or right-to-left layout to part of a page.'
            Intro    = @(
                'Material UI configures components through React context providers. These cmdlets wrap content in those providers, so a setting applies to everything inside the provider and to nothing outside it.'
                'New-MUIThemeProvider gives a section its own theme. New-MUIDefaultPropsProvider changes the default props of every component of a type, such as making every button outlined. New-MUILocaleProvider translates the text built into components such as Pagination and Autocomplete, and New-MUIRtlProvider lays content out from right to left.'
                "New-MUIMediaQuery shows content depending on the size of the screen or any CSS media query. It runs in the browser, so prefer responsive sx values such as @{ display = @{ xs = 'none'; md = 'block' } } when only the styling changes."
            )
            Commands = @(
                @{ Name = 'New-MUIThemeProvider' }
                @{ Name = 'New-MUIDefaultPropsProvider' }
                @{ Name = 'New-MUILocaleProvider' }
                @{ Name = 'New-MUIRtlProvider' }
                @{ Name = 'New-MUIMediaQuery' }
            )
        }
        @{
            Name     = 'Forms'
            Slug     = 'forms'
            Icon     = 'DynamicForm'
            Summary  = 'Collect, validate and submit the values of input components.'
            Intro    = @(
                'New-MUIForm collects the values of the input components inside it by their -Id and passes them to the -OnSubmit script block in $EventData. Components that -OnSubmit returns replace the form, which is an easy way to show a result.'
                '-OnValidate runs whenever a value changes. Return New-MUIValidationResult -Valid to enable the submit button, or -ValidationError with a message to disable it and show why. Test-MUIForm and Invoke-MUIForm validate and submit a form from another event handler.'
            )
            Commands = @(
                @{ Name = 'New-MUIForm' }
                @{ Name = 'New-MUIValidationResult' }
                @{ Name = 'Test-MUIForm' }
                @{ Name = 'Invoke-MUIForm' }
            )
        }
        @{
            Name     = 'Dynamic content'
            Slug     = 'dynamic-content'
            Icon     = 'Autorenew'
            Summary  = 'Render server output that refreshes on demand or on a timer.'
            Intro    = @(
                'New-MUIDynamic runs a script block on the server and renders what it returns. Sync-MUIComponent runs it again from any event handler, and -AutoRefresh runs it again on an interval. Use -LoadingComponent to show something while it runs.'
            )
            Commands = @(
                @{ Name = 'New-MUIDynamic' }
                @{ Name = 'Sync-MUIComponent' }
            )
        }
        @{
            Name     = 'Component control'
            Slug     = 'component-control'
            Icon     = 'Tune'
            Summary  = 'Read and change components on the page from event handlers.'
            Intro    = @(
                'Every component that has an -Id can be read and changed from an event handler. Set-MUIComponent changes props or replaces the content, Get-MUIComponent reads the current props including the values that the user changed, and Add-MUIComponent, Clear-MUIComponent and Remove-MUIComponent change the children.'
                'Props use the JavaScript (camelCase) names from the Material UI API reference, and Set-MUIComponent matches them case-insensitively. Add -Broadcast to change the component for every connected user rather than only the current one.'
            )
            Commands = @(
                @{ Name = 'Set-MUIComponent' }
                @{ Name = 'Get-MUIComponent' }
                @{ Name = 'Add-MUIComponent' }
                @{ Name = 'Clear-MUIComponent' }
                @{ Name = 'Remove-MUIComponent' }
                @{ Name = 'Select-MUIComponent' }
                @{ Name = 'Test-MUIConnected' }
            )
        }
        @{
            Name     = 'Feedback and dialogs'
            Slug     = 'feedback-and-dialogs'
            Icon     = 'NotificationsActive'
            Summary  = 'Show snackbars, dialogs and confirmations from the server.'
            Intro    = @(
                'Show-MUISnackbar displays a short message, and Show-MUIDialog opens a dialog whose content is built on the server. Show-MUIConfirm asks a question and waits for the answer. Show-MUIToast and Show-MUIModal are aliases for users of the earlier app framework.'
            )
            Commands = @(
                @{ Name = 'Show-MUISnackbar' }
                @{ Name = 'Hide-MUISnackbar' }
                @{ Name = 'Show-MUIDialog'; CodeOnly = @(3) }
                @{ Name = 'Hide-MUIDialog' }
                @{ Name = 'Show-MUIConfirm' }
            )
        }
        @{
            Name     = 'Browser integration'
            Slug     = 'browser-integration'
            Icon     = 'OpenInBrowser'
            Summary  = 'Navigate, copy, download, store values and run JavaScript in the browser.'
            Intro    = @(
                'These commands act on the browser of the user who triggered the event: they navigate, copy text to the clipboard, run JavaScript, download files and use the local storage of the browser.'
            )
            Commands = @(
                @{ Name = 'Invoke-MUIRedirect'; CodeOnly = @(1) }
                @{ Name = 'Set-MUIClipboard' }
                @{ Name = 'Invoke-MUIJavaScript' }
                @{ Name = 'Start-MUIDownload'; CodeOnly = @(2) }
                @{ Name = 'Get-MUILocalStorage' }
                @{ Name = 'Set-MUILocalStorage' }
            )
        }
        @{
            Name     = 'File uploads'
            Slug     = 'file-uploads'
            Icon     = 'CloudUpload'
            Summary  = 'Upload files to the server, alone or inside a form.'
            Intro    = @(
                'New-MUIUpload sends files to the server in chunks and shows the progress. When the upload ends, $EventData holds the name, the content type and the path of the file on the server. Inside a form, the file is passed to -OnSubmit under the -Id of the upload.'
            )
            Commands = @(
                @{ Name = 'New-MUIUpload' }
            )
        }
        @{
            Name     = 'Icons'
            Slug     = 'icons'
            Icon     = 'EmojiSymbols'
            Summary  = 'Search and use the Material icons.'
            Intro    = @(
                'Icons come from @mui/icons-material. Pass the PascalCase name of an icon to New-MUIIcon -Icon, and pass New-MUIIcon to parameters that take an icon, such as -StartIcon on a button. Find-MUIIcon searches the names.'
            )
            Extra    = 'New-DocsIconSearch'
            Commands = @(
                @{ Name = 'Find-MUIIcon'; CodeOnly = @(1) }
            )
        }
        @{
            Name     = 'Elements and HTML'
            Slug     = 'elements-and-html'
            Icon     = 'Code'
            Summary  = 'Render HTML and SVG elements, raw HTML and JavaScript functions.'
            Intro    = @(
                'New-MUIElement creates any HTML or SVG element, New-MUIHtml renders a string of HTML, and New-MUIFunction passes a JavaScript function to a prop that expects one, such as -ValueLabelFormat on a slider.'
            )
            Warning  = 'New-MUIHtml does not sanitize the markup. Never pass it text that a user entered.'
            Commands = @(
                @{ Name = 'New-MUIElement' }
                @{ Name = 'New-MUIHtml' }
                @{ Name = 'New-MUIFunction' }
            )
        }
        @{
            Name     = 'Dates and times'
            Slug     = 'dates-and-times'
            Icon     = 'Event'
            Summary  = 'Pick dates and times with the pickers built into the browser.'
            Intro    = @(
                'New-MUIDatePicker shows the date and time pickers built into the browser in a Material UI text field, so the framework needs no MUI X package. New-MUIDateTimePicker and New-MUITimePicker are aliases of it.'
            )
            Commands = @(
                @{ Name = 'New-MUIDatePicker' }
            )
        }
    )
}

function Get-DocsGuide {
    param([string] $DocsSlug)

    Get-DocsGuides | Where-Object { $_.Slug -eq $DocsSlug } | Select-Object -First 1
}

function Get-DocsPageSx {
    @{ maxWidth = 1100; mx = 'auto'; pb = 8 }
}

function Split-DocsParagraphs {
    param([string] $DocsText)

    if ([string]::IsNullOrWhiteSpace($DocsText)) {
        return
    }

    foreach ($DocsBlock in ($DocsText -split '\r?\n\s*\r?\n')) {
        $DocsParagraph = (($DocsBlock -split '\r?\n') | ForEach-Object { $_.Trim() }) -join ' '
        if (-not [string]::IsNullOrWhiteSpace($DocsParagraph)) {
            $DocsParagraph.Trim()
        }
    }
}

function Get-DocsHelpExamples {
    param([object] $DocsHelp)

    foreach ($DocsExample in @($DocsHelp.examples.example)) {
        if (-not $DocsExample) {
            continue
        }

        $DocsCode = ([string]$DocsExample.code -replace '(?m)^PS > ?', '').Trim()
        $DocsRemarks = ((@($DocsExample.remarks) | ForEach-Object { $_.Text }) -join "`n").Trim()
        $DocsTitle = $DocsRemarks
        $DocsDescription = ''
        $DocsSplit = $DocsRemarks.IndexOf('. ')
        if ($DocsSplit -gt 0) {
            $DocsTitle = $DocsRemarks.Substring(0, $DocsSplit)
            $DocsDescription = $DocsRemarks.Substring($DocsSplit + 2).Trim()
        }

        [pscustomobject]@{
            Title       = $DocsTitle.TrimEnd('.')
            Description = $DocsDescription
            Code        = $DocsCode
        }
    }
}

function Get-DocsHelpParameters {
    param([object] $DocsHelp)

    $DocsCommand = Get-Command -Name $DocsHelp.Name -ErrorAction SilentlyContinue
    foreach ($DocsParameter in @($DocsHelp.parameters.parameter)) {
        if (-not $DocsParameter) {
            continue
        }

        $DocsValues = $null
        if ($DocsCommand -and $DocsCommand.Parameters.ContainsKey($DocsParameter.name)) {
            $DocsValues = ($DocsCommand.Parameters[$DocsParameter.name].Attributes |
                Where-Object { $_ -is [System.Management.Automation.ValidateSetAttribute] } |
                Select-Object -First 1).ValidValues
        }

        $DocsDefault = [string]$DocsParameter.defaultValue
        if ($DocsDefault -in @('None', 'False')) {
            $DocsDefault = ''
        }

        [pscustomobject]@{
            Name        = $DocsParameter.name
            Type        = [string]$DocsParameter.type.name
            Default     = $DocsDefault
            Description = ((@($DocsParameter.description) | ForEach-Object { $_.Text }) -join ' ').Trim()
            Values      = @($DocsValues | Where-Object { $null -ne $_ })
            Required    = [string]$DocsParameter.required -eq 'true'
        }
    }
}

function Get-DocsSearchOptions {
    $DocsCatalog = Get-DocsCatalog
    foreach ($DocsGuide in Get-DocsGuides) {
        @{ label = "$($DocsGuide.Name) guide"; value = "/guides/$($DocsGuide.Slug)" }
    }

    foreach ($DocsCategory in $DocsCatalog.categories) {
        @{ label = "$DocsCategory components"; value = (Get-DocsCategoryUrl -DocsCategory $DocsCategory) }
    }

    foreach ($DocsComponent in ($DocsCatalog.components | Sort-Object -Property name)) {
        @{ label = $DocsComponent.name; value = (Get-DocsComponentUrl -DocsName $DocsComponent.name) }
    }
}

function New-DocsHeaderSearch {
    New-MUIAutocomplete -Options @(Get-DocsSearchOptions) -Placeholder 'Search the docs' -Size small -Sx @{
        width                 = 260
        mr                    = 1
        display               = @{ xs = 'none'; md = 'block' }
        '& .MuiInputBase-root' = @{ bgcolor = 'background.paper'; color = 'text.primary' }
    } -OnChange {
        if ($EventData -and $EventData.value) {
            Invoke-MUIRedirect -Url $EventData.value
        }
    }
}

function New-DocsHeading {
    param(
        [string] $DocsText,
        [string] $DocsVariant = 'h4',
        [string] $DocsComponent = 'h2'
    )

    New-MUITypography -Variant $DocsVariant -Component $DocsComponent -Sx @{ mt = 6; mb = 2; fontWeight = 600 } -Content $DocsText
}

function New-DocsCode {
    param(
        [string] $DocsCode,
        [switch] $DocsEmbedded
    )

    $DocsBlock = {
        New-MUIBox -Sx @{ position = 'relative'; bgcolor = 'action.hover' } -Content {
            New-MUIBox -Component pre -Sx @{
                fontFamily = 'ui-monospace, SFMono-Regular, Consolas, Menlo, monospace'
                fontSize   = 13
                lineHeight = 1.6
                m          = 0
                p          = 2
                pr         = 6
                overflow   = 'auto'
            } -Content $DocsCode
            New-MUIBox -Sx @{ position = 'absolute'; top = 6; right = 6 } -Content {
                New-MUITooltip -Title 'Copy' -Content {
                    New-MUIIconButton -Size small -AriaLabel 'Copy code' -OnClick {
                        Set-MUIClipboard -Data $DocsCode -ToastOnSuccess
                    } -Content {
                        New-MUIIcon -Icon ContentCopy -FontSize small
                    }
                }
            }
        }
    }

    if ($DocsEmbedded) {
        & $DocsBlock
    }
    else {
        New-MUIPaper -Variant outlined -Sx @{ overflow = 'hidden' } -Content $DocsBlock
    }
}

function New-DocsDemo {
    param(
        [string] $DocsTitle,
        [string] $DocsDescription,
        [string] $DocsCode,
        [switch] $DocsCodeOnly
    )

    New-MUIBox -Sx @{ mb = 4 } -Content {
        if ($DocsTitle) {
            New-MUITypography -Variant h6 -Component h3 -Content $DocsTitle
        }

        if ($DocsDescription) {
            New-MUITypography -Variant body2 -Color text.secondary -Sx @{ mb = 1.5 } -Content $DocsDescription
        }

        if ($DocsCodeOnly) {
            New-DocsCode -DocsCode $DocsCode
        }
        else {
            New-MUIPaper -Variant outlined -Sx @{ overflow = 'hidden' } -Content {
                New-MUIBox -Sx @{ p = 3 } -Content {
                    try {
                        & ([scriptblock]::Create($DocsCode))
                    }
                    catch {
                        New-MUIAlert -Severity error -Content "This example could not run: $($_.Exception.Message)"
                    }
                }
                New-MUIDivider
                New-DocsCode -DocsCode $DocsCode -DocsEmbedded
            }
        }
    }
}

function New-DocsParameterTable {
    param(
        [object[]] $DocsRows,
        [switch] $DocsPlain
    )

    $DocsTable = {
        New-MUITable -Size small -Content {
            New-MUITableHead -Content {
                New-MUITableRow -Content {
                    foreach ($DocsHeader in 'Parameter', 'Type', 'Default', 'Description') {
                        New-MUITableCell -Sx @{ fontWeight = 600 } -Content $DocsHeader
                    }
                }
            }
            New-MUITableBody -Content {
                foreach ($DocsRow in $DocsRows) {
                    New-MUITableRow -Hover -Content {
                        New-MUITableCell -Sx @{ verticalAlign = 'top'; whiteSpace = 'nowrap' } -Content {
                            New-MUITypography -Variant body2 -Component span -Sx @{ fontFamily = 'monospace'; fontWeight = 600 } -Content "-$($DocsRow.Name)"
                            if ($DocsRow.Required) {
                                New-MUIChip -Label 'Required' -Size small -Color warning -Variant outlined -Sx @{ ml = 1 }
                            }
                        }
                        New-MUITableCell -Sx @{ verticalAlign = 'top'; fontFamily = 'monospace'; color = 'primary.main'; whiteSpace = 'nowrap' } -Content $DocsRow.Type
                        New-MUITableCell -Sx @{ verticalAlign = 'top'; fontFamily = 'monospace' } -Content $DocsRow.Default
                        New-MUITableCell -Sx @{ verticalAlign = 'top'; minWidth = 280 } -Content {
                            New-MUITypography -Variant body2 -Content $DocsRow.Description
                            $DocsValues = @($DocsRow.Values | Where-Object { $null -ne $_ -and "$_" -ne '' })
                            if ($DocsValues.Count -gt 0) {
                                New-MUITypography -Variant caption -Color text.secondary -Component div -Sx @{ mt = 0.5 } -Content "Values: $($DocsValues -join ', ')"
                            }
                        }
                    }
                }
            }
        }
    }

    if ($DocsPlain) {
        New-MUIBox -Sx @{ overflowX = 'auto' } -Content $DocsTable
    }
    else {
        New-MUIPaper -Variant outlined -Sx @{ overflowX = 'auto' } -Content $DocsTable
    }
}

function New-DocsCard {
    param(
        [string] $DocsTitle,
        [string] $DocsSubtitle,
        [string] $DocsText,
        [string] $DocsIcon,
        [string] $DocsUrl
    )

    New-MUICard -Variant outlined -Sx @{ height = '100%' } -Content {
        New-MUICardActionArea -Sx @{ height = '100%'; display = 'flex'; flexDirection = 'column'; alignItems = 'stretch'; justifyContent = 'flex-start' } -OnClick {
            Invoke-MUIRedirect -Url $DocsUrl
        } -Content {
            New-MUICardContent -Content {
                New-MUIStack -Direction row -Spacing 1.5 -Sx @{ alignItems = 'center'; mb = 1 } -Content {
                    if ($DocsIcon) {
                        New-MUIIcon -Icon $DocsIcon -Color primary
                    }
                    New-MUITypography -Variant h6 -Component h3 -Content $DocsTitle
                }
                if ($DocsSubtitle) {
                    New-MUITypography -Variant caption -Color primary -Component div -Sx @{ fontFamily = 'monospace'; mb = 1 } -Content $DocsSubtitle
                }
                if ($DocsText) {
                    New-MUITypography -Variant body2 -Color text.secondary -Content $DocsText
                }
            }
        }
    }
}

function New-DocsCommandSection {
    param(
        [string] $DocsName,
        [int[]] $DocsCodeOnly = @(),
        [switch] $DocsAllCodeOnly
    )

    $DocsHelp = Get-Help -Name $DocsName -Full -ErrorAction SilentlyContinue
    $DocsDescription = (@($DocsHelp.description) | ForEach-Object { $_.Text }) -join "`n"
    $DocsParameters = @(Get-DocsHelpParameters -DocsHelp $DocsHelp)
    $DocsAliases = @((Get-Module -Name PowerShellUniversal.Mui).ExportedAliases.Values | Where-Object { $_.ResolvedCommandName -eq $DocsName } | ForEach-Object { $_.Name })

    New-MUIBox -Sx @{ mb = 8 } -Content {
        New-MUIDivider -Sx @{ mb = 4 }
        New-MUITypography -Variant h4 -Component h2 -Sx @{ fontFamily = 'monospace'; fontWeight = 600; fontSize = @{ xs = '1.4rem'; md = '1.8rem' }; wordBreak = 'break-word' } -Content $DocsName
        if ($DocsAliases.Count -gt 0) {
            New-MUITypography -Variant caption -Color text.secondary -Component div -Content "Aliases: $($DocsAliases -join ', ')"
        }

        New-MUITypography -Variant subtitle1 -Color text.secondary -Sx @{ mt = 1; mb = 2 } -Content $DocsHelp.Synopsis
        foreach ($DocsParagraph in (Split-DocsParagraphs -DocsText $DocsDescription)) {
            New-MUITypography -Variant body1 -Sx @{ mb = 1.5 } -Content $DocsParagraph
        }

        $DocsIndex = 0
        foreach ($DocsExample in (Get-DocsHelpExamples -DocsHelp $DocsHelp)) {
            $DocsIndex++
            $DocsShowCodeOnly = $DocsAllCodeOnly -or ($DocsCodeOnly -contains $DocsIndex)
            New-DocsDemo -DocsTitle $DocsExample.Title -DocsDescription $DocsExample.Description -DocsCode $DocsExample.Code -DocsCodeOnly:$DocsShowCodeOnly
        }

        if ($DocsParameters.Count -gt 0) {
            New-MUIAccordion -Variant outlined -DisableGutters -Content {
                New-MUIAccordionSummary -ExpandIcon (New-MUIIcon -Icon ExpandMore) -Content {
                    New-MUITypography -Variant subtitle1 -Sx @{ fontWeight = 600 } -Content "Parameters ($($DocsParameters.Count))"
                }
                New-MUIAccordionDetails -Sx @{ p = 0 } -Content {
                    New-DocsParameterTable -DocsRows $DocsParameters -DocsPlain
                }
            }
        }
    }
}

function New-DocsComponentContent {
    param([string] $DocsName)

    $DocsComponent = Get-DocsComponent -DocsName $DocsName
    if (-not $DocsComponent) {
        New-MUIAlert -Severity warning -Content "The component '$DocsName' is not in the catalog."
        return
    }

    $DocsCategoryUrl = Get-DocsCategoryUrl -DocsCategory $DocsComponent.category
    $DocsRows = [System.Collections.Generic.List[object]]::new()
    if ($DocsComponent.hasContent) {
        $DocsRows.Add([pscustomobject]@{ Name = 'Content'; Type = 'Object'; Default = ''; Description = 'The children of the component: components, strings or a script block that returns them. Aliases: Text, Children.'; Values = @(); Required = $false })
    }

    foreach ($DocsParameter in $DocsComponent.parameters) {
        $DocsRows.Add([pscustomobject]@{
            Name        = $DocsParameter.name
            Type        = $DocsParameter.type
            Default     = [string]$DocsParameter.default
            Description = $DocsParameter.description
            Values      = @($DocsParameter.values)
            Required    = $false
        })
    }

    $DocsRows.Add([pscustomobject]@{ Name = 'Id'; Type = 'String'; Default = ''; Description = 'The ID of the component, used to read or change it with Get-MUIComponent, Set-MUIComponent and the other component commands.'; Values = @(); Required = $false })
    $DocsRows.Add([pscustomobject]@{ Name = 'Props'; Type = 'Hashtable'; Default = ''; Description = 'Extra props passed to the component as they are, for props without a parameter. Keys use the JavaScript names.'; Values = @(); Required = $false })

    New-MUIBox -Sx (Get-DocsPageSx) -Content {
        New-MUIStack -Spacing 2 -Sx @{ alignItems = 'flex-start' } -Content {
            New-MUIChip -Label $DocsComponent.category -Size small -Color primary -Variant outlined -OnClick {
                Invoke-MUIRedirect -Url $DocsCategoryUrl
            }
            New-MUITypography -Variant h3 -Component h1 -Sx @{ fontWeight = 700 } -Content $DocsComponent.name
            New-MUITypography -Variant h6 -Color text.secondary -Sx @{ fontWeight = 400 } -Content $DocsComponent.synopsis
            if ($DocsComponent.description -and $DocsComponent.description -ne $DocsComponent.synopsis) {
                foreach ($DocsParagraph in (Split-DocsParagraphs -DocsText $DocsComponent.description)) {
                    New-MUITypography -Variant body1 -Content $DocsParagraph
                }
            }

            New-MUIStack -Direction row -Spacing 2 -UseFlexGap -Sx @{ flexWrap = 'wrap'; alignItems = 'center' } -Content {
                New-MUIChip -Label $DocsComponent.cmdlet -Sx @{ fontFamily = 'monospace' }
                New-MUILink -Href $DocsComponent.link -Target _blank -Rel 'noopener noreferrer' -Underline hover -Sx @{ display = 'inline-flex'; alignItems = 'center'; gap = 0.5 } -Content {
                    'Material UI API reference'
                    New-MUIIcon -Icon OpenInNew -FontSize inherit
                }
            }
        }

        if (@($DocsComponent.examples).Count -gt 0) {
            New-DocsHeading -DocsText 'Examples'
            foreach ($DocsExample in $DocsComponent.examples) {
                New-DocsDemo -DocsTitle $DocsExample.title -DocsDescription $DocsExample.description -DocsCode $DocsExample.code
            }
        }

        New-DocsHeading -DocsText 'Parameters'
        New-DocsParameterTable -DocsRows $DocsRows.ToArray()
    }
}

function New-DocsCategoryContent {
    param([string] $DocsCategory)

    $DocsInfo = Get-DocsCategoryInfo -DocsCategory $DocsCategory
    $DocsComponents = @((Get-DocsCatalog).components | Where-Object { $_.category -eq $DocsCategory } | Sort-Object -Property name)

    New-MUIBox -Sx (Get-DocsPageSx) -Content {
        New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center'; mb = 1 } -Content {
            New-MUIIcon -Icon $DocsInfo.Icon -Color primary -FontSize large
            New-MUITypography -Variant h3 -Component h1 -Sx @{ fontWeight = 700 } -Content $DocsCategory
        }
        New-MUITypography -Variant h6 -Color text.secondary -Sx @{ fontWeight = 400; mb = 4 } -Content "$($DocsInfo.Summary) $($DocsComponents.Count) components."

        New-MUIGrid -Container -Spacing 2 -Content {
            foreach ($DocsItem in $DocsComponents) {
                New-MUIGrid -Size @{ xs = 12; sm = 6; lg = 4 } -Content {
                    New-DocsCard -DocsTitle $DocsItem.name -DocsSubtitle $DocsItem.cmdlet -DocsText $DocsItem.synopsis -DocsUrl (Get-DocsComponentUrl -DocsName $DocsItem.name)
                }
            }
        }
    }
}

function New-DocsGuideContent {
    param([string] $DocsSlug)

    $DocsGuide = Get-DocsGuide -DocsSlug $DocsSlug
    if (-not $DocsGuide) {
        New-MUIAlert -Severity warning -Content "The guide '$DocsSlug' does not exist."
        return
    }

    New-MUIBox -Sx (Get-DocsPageSx) -Content {
        New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center'; mb = 2 } -Content {
            New-MUIIcon -Icon $DocsGuide.Icon -Color primary -FontSize large
            New-MUITypography -Variant h3 -Component h1 -Sx @{ fontWeight = 700 } -Content $DocsGuide.Name
        }

        foreach ($DocsParagraph in $DocsGuide.Intro) {
            New-MUITypography -Variant body1 -Sx @{ mb = 2; fontSize = '1.05rem' } -Content $DocsParagraph
        }

        if ($DocsGuide.Warning) {
            New-MUIAlert -Severity warning -Sx @{ mb = 2 } -Content $DocsGuide.Warning
        }

        if ($DocsGuide.Extra) {
            & $DocsGuide.Extra
        }

        New-DocsHeading -DocsText 'Commands'
        New-MUIStack -Direction row -Spacing 1 -UseFlexGap -Sx @{ flexWrap = 'wrap'; mb = 4 } -Content {
            foreach ($DocsCommandSpec in $DocsGuide.Commands) {
                New-MUIChip -Label $DocsCommandSpec.Name -Variant outlined -Sx @{ fontFamily = 'monospace' }
            }
        }

        foreach ($DocsCommandSpec in $DocsGuide.Commands) {
            $DocsSectionCodeOnly = [int[]]@($DocsCommandSpec.CodeOnly | Where-Object { $null -ne $_ })
            New-DocsCommandSection -DocsName $DocsCommandSpec.Name -DocsCodeOnly $DocsSectionCodeOnly -DocsAllCodeOnly:([bool]$DocsCommandSpec.AllCodeOnly)
        }
    }
}

function New-DocsGettingStarted {
    New-DocsHeading -DocsText 'Create an app'
    New-MUITypography -Variant body1 -Sx @{ mb = 2 } -Content 'Create the app in the admin console and choose PowerShellUniversal.Mui as its framework, or add it to apps.ps1 in the configuration repository:'
    New-DocsCode -DocsCode @'
New-PSUApp -Name 'My app' -BaseUrl '/myapp' -FilePath 'myapp.ps1' -Framework 'PowerShellUniversal.Mui'
'@

    New-MUITypography -Variant body1 -Sx @{ mt = 3; mb = 2 } -Content 'Then return New-MUIApp from the app script:'
    New-DocsCode -DocsCode @'
New-MUIApp -Title 'My app' -Theme (New-MUITheme -Primary '#1976d2') -Content {
    New-MUITypography -Variant h4 -GutterBottom -Content 'Hello, world!'
    New-MUITextField -Id 'name' -Label 'What is your name?'
    New-MUIButton -Variant contained -Content 'Say hello' -OnClick {
        $Name = Get-MUIComponent -Id 'name' -Property 'value'
        Show-MUISnackbar -Message "Hello, $Name!" -Severity success
    }
}
'@

    New-DocsHeading -DocsText 'Events and variables'
    New-DocsDemo -DocsTitle 'Variables in event handlers' -DocsDescription 'Each button captures the value that $Color had when the button was created. $EventData is not used by a click, so the handler reads the color from its captured variable.' -DocsCode @'
New-MUIStack -Direction row -Spacing 1 -Content {
    foreach ($Color in 'primary', 'secondary', 'success', 'error') {
        New-MUIButton -Variant contained -Color $Color -Content $Color -OnClick {
            Show-MUISnackbar -Message "You clicked the $Color button."
        }
    }
}
'@
    New-DocsDemo -DocsTitle 'Values from the browser' -DocsDescription 'An input sends its new value in $EventData. Here the handler copies it into a typography component.' -DocsCode @'
New-MUIStack -Spacing 2 -Content {
    New-MUITextField -Label 'Type something' -OnChange {
        Set-MUIComponent -Id 'echo' -Content "You typed: $EventData"
    }
    New-MUITypography -Id 'echo' -Content 'You typed: '
}
'@

    New-DocsHeading -DocsText 'Aliases'
    New-MUITypography -Variant body1 -Sx @{ mb = 2 } -Content 'These aliases keep the names that users of other frameworks expect:'
    $DocsAliasRows = @((Get-Module -Name PowerShellUniversal.Mui).ExportedAliases.Values | Sort-Object -Property Name)
    New-MUIPaper -Variant outlined -Sx @{ overflowX = 'auto' } -Content {
        New-MUITable -Size small -Content {
            New-MUITableHead -Content {
                New-MUITableRow -Content {
                    New-MUITableCell -Sx @{ fontWeight = 600 } -Content 'Alias'
                    New-MUITableCell -Sx @{ fontWeight = 600 } -Content 'Command'
                }
            }
            New-MUITableBody -Content {
                foreach ($DocsAlias in $DocsAliasRows) {
                    New-MUITableRow -Content {
                        New-MUITableCell -Sx @{ fontFamily = 'monospace' } -Content $DocsAlias.Name
                        New-MUITableCell -Sx @{ fontFamily = 'monospace' } -Content $DocsAlias.ResolvedCommandName
                    }
                }
            }
        }
    }
}

function New-DocsThemePlayground {
    New-DocsHeading -DocsText 'Theme playground'
    New-MUITypography -Variant body1 -Sx @{ mb = 2 } -Content 'These controls call Set-MUITheme with -Merge, so each one changes a single setting of the theme of this browser tab. Nothing is saved: reload the page or select Reset theme to go back.'

    New-MUIPaper -Variant outlined -Sx @{ p = 3 } -Content {
        New-MUIGrid -Container -Spacing 4 -Content {
            New-MUIGrid -Size @{ xs = 12; md = 5 } -Content {
                New-MUIStack -Spacing 3 -Content {
                    New-MUIBox -Content {
                        New-MUITypography -Variant overline -Component div -Content 'Primary color'
                        New-MUIStack -Direction row -Spacing 1 -UseFlexGap -Sx @{ flexWrap = 'wrap' } -Content {
                            foreach ($DocsSwatch in '#1976d2', '#5c6bc0', '#9c27b0', '#00897b', '#2e7d32', '#ed6c02', '#d32f2f') {
                                New-MUITooltip -Title $DocsSwatch -Content {
                                    New-MUIIconButton -AriaLabel "Use $DocsSwatch as the primary color" -Sx @{ width = 36; height = 36; bgcolor = $DocsSwatch; boxShadow = 1; '&:hover' = @{ bgcolor = $DocsSwatch; opacity = 0.85 } } -OnClick {
                                        Set-MUITheme -Theme (New-MUITheme -Primary $DocsSwatch) -Merge
                                    }
                                }
                            }
                        }
                    }

                    New-MUIBox -Content {
                        New-MUITypography -Variant overline -Component div -Content 'Secondary color'
                        New-MUIStack -Direction row -Spacing 1 -UseFlexGap -Sx @{ flexWrap = 'wrap' } -Content {
                            foreach ($DocsSwatch in '#9c27b0', '#f50057', '#00bcd4', '#ff9800', '#8bc34a', '#795548') {
                                New-MUITooltip -Title $DocsSwatch -Content {
                                    New-MUIIconButton -AriaLabel "Use $DocsSwatch as the secondary color" -Sx @{ width = 36; height = 36; bgcolor = $DocsSwatch; boxShadow = 1; '&:hover' = @{ bgcolor = $DocsSwatch; opacity = 0.85 } } -OnClick {
                                        Set-MUITheme -Theme (New-MUITheme -Secondary $DocsSwatch) -Merge
                                    }
                                }
                            }
                        }
                    }

                    New-MUIBox -Content {
                        New-MUITypography -Variant overline -Component div -Content 'Corner radius'
                        New-MUIButtonGroup -Size small -Variant outlined -Content {
                            foreach ($DocsRadius in 0, 4, 8, 16) {
                                New-MUIButton -Content "$DocsRadius px" -OnClick {
                                    Set-MUITheme -Theme (New-MUITheme -BorderRadius $DocsRadius) -Merge
                                }
                            }
                        }
                    }

                    New-MUIBox -Content {
                        New-MUITypography -Variant overline -Component div -Content 'Spacing'
                        New-MUIButtonGroup -Size small -Variant outlined -Content {
                            foreach ($DocsSpacing in @(@{ Text = 'Compact'; Value = 6 }, @{ Text = 'Default'; Value = 8 }, @{ Text = 'Roomy'; Value = 10 })) {
                                $DocsSpacingValue = $DocsSpacing.Value
                                New-MUIButton -Content $DocsSpacing.Text -OnClick {
                                    Set-MUITheme -Theme (New-MUITheme -Spacing $DocsSpacingValue) -Merge
                                }
                            }
                        }
                    }

                    New-MUIBox -Content {
                        New-MUITypography -Variant overline -Component div -Content 'Color scheme'
                        New-MUIColorSchemeToggle -Variant buttons -IncludeSystem -Size small
                    }

                    New-MUIBox -Content {
                        New-MUIButton -Variant text -StartIcon (New-MUIIcon -Icon RestartAlt) -Content 'Reset theme' -OnClick {
                            Reset-MUITheme
                        }
                    }
                }
            }

            New-MUIGrid -Size @{ xs = 12; md = 7 } -Content {
                New-MUITypography -Variant overline -Component div -Sx @{ mb = 1 } -Content 'Preview'
                New-MUIStack -Spacing 2 -Content {
                    New-MUIStack -Direction row -Spacing 1 -UseFlexGap -Sx @{ flexWrap = 'wrap'; alignItems = 'center' } -Content {
                        New-MUIButton -Variant contained -Content 'Primary'
                        New-MUIButton -Variant contained -Color secondary -Content 'Secondary'
                        New-MUIButton -Variant outlined -Content 'Outlined'
                        New-MUIChip -Label 'Chip' -Color primary
                        New-MUIChip -Label 'Outlined chip' -Color secondary -Variant outlined
                    }
                    New-MUITextField -Label 'Text field' -Size small -FullWidth
                    New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
                        New-MUISwitch -Checked
                        New-MUICheckbox -Checked
                        New-MUISlider -DefaultValue 40 -Sx @{ flexGrow = 1 }
                    }
                    New-MUIAlert -Severity info -Content 'Status colors such as info come from the theme too.'
                    New-MUICard -Variant outlined -Content {
                        New-MUICardContent -Content {
                            New-MUITypography -Variant h6 -Content 'Card'
                            New-MUITypography -Variant body2 -Color text.secondary -Content 'Cards, papers and inputs follow the corner radius.'
                        }
                        New-MUICardActions -Content {
                            New-MUIButton -Size small -Content 'Action'
                            New-MUIButton -Size small -Color secondary -Content 'Other action'
                        }
                    }
                }
            }
        }
    }
}

function New-DocsIconResults {
    param([string] $DocsQuery)

    $DocsTrimmed = "$DocsQuery".Trim()
    $DocsIcons = @(if ($DocsTrimmed) { Find-MUIIcon -Name $DocsTrimmed } else { Find-MUIIcon -Name 'Arrow' })
    $DocsLimit = 120
    $DocsShown = @($DocsIcons | Select-Object -First $DocsLimit)

    $DocsSummary = if ($DocsIcons.Count -eq 0) {
        "No icon matches '$DocsTrimmed'."
    }
    elseif ($DocsIcons.Count -gt $DocsLimit) {
        "Showing $DocsLimit of $($DocsIcons.Count) icons."
    }
    else {
        "$($DocsIcons.Count) icons."
    }

    New-MUITypography -Variant caption -Color text.secondary -Component div -Sx @{ mb = 1 } -Content $DocsSummary
    New-MUIGrid -Container -Spacing 1 -Content {
        foreach ($DocsIcon in $DocsShown) {
            New-MUIGrid -Size @{ xs = 6; sm = 4; md = 3; lg = 2 } -Content {
                New-MUIPaper -Variant outlined -Sx @{ p = 1.5; height = '100%'; textAlign = 'center' } -Content {
                    New-MUIIcon -Icon $DocsIcon -FontSize large
                    New-MUITypography -Variant caption -Component div -Sx @{ wordBreak = 'break-all'; userSelect = 'all' } -Content $DocsIcon
                }
            }
        }
    }
}

function New-DocsIconSearch {
    $DocsIconCount = @(Find-MUIIcon).Count

    New-DocsHeading -DocsText 'Icon search'
    New-MUITypography -Variant body1 -Sx @{ mb = 2 } -Content "Search the names of all $DocsIconCount icons. Each keystroke runs Find-MUIIcon on the server and replaces the results with Set-MUIComponent."
    New-MUITextField -Label 'Search icons' -Placeholder 'Cloud, Person, Arrow...' -Size small -Sx @{ width = 320; maxWidth = '100%'; mb = 2 } -OnChange {
        $DocsIconQuery = [string]$EventData
        Set-MUIComponent -Id 'docsIconResults' -Content {
            New-DocsIconResults -DocsQuery $DocsIconQuery
        }
    }
    New-MUIBox -Id 'docsIconResults' -Content {
        New-DocsIconResults -DocsQuery ''
    }
}

function New-DocsHome {
    $DocsCatalog = Get-DocsCatalog
    $DocsComponentCount = @($DocsCatalog.components).Count

    New-MUIBox -Sx (Get-DocsPageSx) -Content {
        New-MUIBox -Sx @{ py = @{ xs = 3; md = 6 } } -Content {
            New-MUITypography -Variant overline -Color primary -Component div -Sx @{ fontWeight = 700 } -Content 'PowerShell Universal app framework'
            New-MUITypography -Variant h2 -Component h1 -Sx @{ fontWeight = 800; mb = 2; fontSize = @{ xs = '2.4rem'; md = '3.6rem' } } -Content 'Material UI for PowerShell'
            New-MUITypography -Variant h6 -Color text.secondary -Sx @{ fontWeight = 400; maxWidth = 760; mb = 3 } -Content "Build PowerShell Universal apps with Material UI. Each of the $DocsComponentCount components is a New-MUI* cmdlet, every prop is a parameter, and event handlers are PowerShell script blocks that run on the server."
            New-MUIStack -Direction row -Spacing 1 -UseFlexGap -Sx @{ flexWrap = 'wrap'; mb = 4 } -Content {
                New-MUIChip -Label 'Material UI 9.6' -Color primary -Variant outlined
                New-MUIChip -Label 'React 19.3' -Color primary -Variant outlined
                New-MUIChip -Label 'Vite 8 + SWC' -Color primary -Variant outlined
                New-MUIChip -Label 'MIT-licensed components only' -Color success -Variant outlined
            }
            New-MUIStack -Direction row -Spacing 2 -UseFlexGap -Sx @{ flexWrap = 'wrap' } -Content {
                New-MUIButton -Variant contained -Size large -EndIcon (New-MUIIcon -Icon ArrowForward) -Content 'Get started' -OnClick {
                    Invoke-MUIRedirect -Url '/guides/getting-started'
                }
                New-MUIButton -Variant outlined -Size large -Content 'Browse components' -OnClick {
                    Invoke-MUIRedirect -Url '/category/inputs'
                }
            }
        }

        New-MUIAlert -Severity info -Content 'This framework uses only @mui/material and @mui/icons-material, which are MIT licensed. It does not use MUI X, so dates and times use the pickers built into the browser.'

        New-DocsHeading -DocsText 'Quick start'
        New-MUITypography -Variant body1 -Sx @{ mb = 2 } -Content 'An app script returns New-MUIApp:'
        New-DocsCode -DocsCode @'
New-MUIApp -Title 'My app' -Content {
    New-MUIStack -Spacing 2 -Sx @{ maxWidth = 360 } -Content {
        New-MUITypography -Variant h5 -Content 'Hello, world!'
        New-MUITextField -Id 'name' -Label 'What is your name?'
        New-MUIButton -Variant contained -Content 'Say hello' -OnClick {
            $Name = Get-MUIComponent -Id 'name' -Property 'value'
            Show-MUISnackbar -Message "Hello, $Name!" -Severity success
        }
    }
}
'@
        New-MUITypography -Variant body1 -Sx @{ mt = 3; mb = 2 } -Content 'Here is its content, running live:'
        New-DocsDemo -DocsCode @'
New-MUIStack -Spacing 2 -Sx @{ maxWidth = 360 } -Content {
    New-MUITypography -Variant h5 -Content 'Hello, world!'
    New-MUITextField -Id 'name' -Label 'What is your name?'
    New-MUIButton -Variant contained -Content 'Say hello' -OnClick {
        $Name = Get-MUIComponent -Id 'name' -Property 'value'
        Show-MUISnackbar -Message "Hello, $Name!" -Severity success
    }
}
'@

        New-DocsHeading -DocsText 'Components'
        New-MUIGrid -Container -Spacing 2 -Content {
            foreach ($DocsCategory in $DocsCatalog.categories) {
                $DocsInfo = Get-DocsCategoryInfo -DocsCategory $DocsCategory
                $DocsCount = @($DocsCatalog.components | Where-Object { $_.category -eq $DocsCategory }).Count
                New-MUIGrid -Size @{ xs = 12; sm = 6; lg = 3 } -Content {
                    New-DocsCard -DocsTitle $DocsCategory -DocsSubtitle "$DocsCount components" -DocsText $DocsInfo.Summary -DocsIcon $DocsInfo.Icon -DocsUrl (Get-DocsCategoryUrl -DocsCategory $DocsCategory)
                }
            }
        }

        New-DocsHeading -DocsText 'Guides'
        New-MUIGrid -Container -Spacing 2 -Content {
            foreach ($DocsGuide in Get-DocsGuides) {
                New-MUIGrid -Size @{ xs = 12; sm = 6; lg = 4 } -Content {
                    New-DocsCard -DocsTitle $DocsGuide.Name -DocsText $DocsGuide.Summary -DocsIcon $DocsGuide.Icon -DocsUrl "/guides/$($DocsGuide.Slug)"
                }
            }
        }
    }
}

$DocsCatalog = Get-DocsCatalog
$DocsGuideList = @(Get-DocsGuides)

$Pages = [System.Collections.Generic.List[object]]::new()
$Pages.Add((New-MUIPage -Name 'Home' -Url '/' -DefaultHomePage -Icon Home -Content {
    New-DocsHome
}))

foreach ($DocsGuide in $DocsGuideList) {
    $DocsGuideSlug = $DocsGuide.Slug
    $Pages.Add((New-MUIPage -Name $DocsGuide.Name -Url "/guides/$DocsGuideSlug" -Icon $DocsGuide.Icon -Content {
        New-DocsGuideContent -DocsSlug $DocsGuideSlug
    }))
}

foreach ($DocsCategory in $DocsCatalog.categories) {
    $DocsCategoryName = $DocsCategory
    $Pages.Add((New-MUIPage -Name "$DocsCategoryName components" -Url (Get-DocsCategoryUrl -DocsCategory $DocsCategoryName) -Icon (Get-DocsCategoryInfo -DocsCategory $DocsCategoryName).Icon -Content {
        New-DocsCategoryContent -DocsCategory $DocsCategoryName
    }))
}

foreach ($DocsComponentItem in $DocsCatalog.components) {
    $DocsComponentName = $DocsComponentItem.name
    $Pages.Add((New-MUIPage -Name $DocsComponentName -Url (Get-DocsComponentUrl -DocsName $DocsComponentName) -Content {
        New-DocsComponentContent -DocsName $DocsComponentName
    }))
}

$Navigation = @(
    New-MUINavigationItem -Text 'Home' -Url '/' -Icon Home
    New-MUINavigationItem -Text 'Guides' -Icon MenuBook -Expanded -Children @(
        foreach ($DocsGuide in $DocsGuideList) {
            New-MUINavigationItem -Text $DocsGuide.Name -Url "/guides/$($DocsGuide.Slug)" -Icon $DocsGuide.Icon
        }
    )
    foreach ($DocsCategory in $DocsCatalog.categories) {
        New-MUINavigationItem -Text $DocsCategory -Url (Get-DocsCategoryUrl -DocsCategory $DocsCategory) -Icon (Get-DocsCategoryInfo -DocsCategory $DocsCategory).Icon -Children @(
            foreach ($DocsComponentItem in ($DocsCatalog.components | Where-Object { $_.category -eq $DocsCategory } | Sort-Object -Property name)) {
                New-MUINavigationItem -Text $DocsComponentItem.name -Url (Get-DocsComponentUrl -DocsName $DocsComponentItem.name)
            }
        )
    }
)

New-MUIApp -Title 'Material UI for PowerShell Universal' -Pages $Pages.ToArray() -Navigation $Navigation -NavigationLayout Permanent -Theme (New-MUITheme -Primary '#1976d2' -BorderRadius 8) -HeaderContent {
    New-DocsHeaderSearch
}
