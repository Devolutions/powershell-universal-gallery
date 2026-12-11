function New-MUIThemeProvider {
    <#
    .SYNOPSIS
    Applies a different theme to part of a page.

    .DESCRIPTION
    New-MUIThemeProvider renders its content with a theme created with New-MUITheme. The theme is merged over the theme of the app, so a theme that sets only -Primary changes only the primary color of the content. Use -ColorScheme to show the content in the light or dark color scheme whatever the user chose, for example a dark hero banner in a light page.

    .PARAMETER Id
    The Id of the provider. A random Id is generated when it is not set.

    .PARAMETER Theme
    The theme of the content, created with New-MUITheme.

    .PARAMETER ColorScheme
    Shows the content in this color scheme: light or dark. By default the content follows the color scheme of the app.

    .PARAMETER Content
    The components the theme applies to.

    .EXAMPLE
    PS > New-MUIStack -Direction row -Spacing 2 -Content {
    PS >     New-MUIButton -Variant contained -Content 'App theme'
    PS >     New-MUIThemeProvider -Theme (New-MUITheme -Primary '#d81b60' -BorderRadius 20) -Content {
    PS >         New-MUIButton -Variant contained -Content 'Pink and round'
    PS >     }
    PS > }

    Nested theme. Shows a button with the theme of the app next to a button with another color and shape.

    .EXAMPLE
    PS > New-MUIThemeProvider -Theme (New-MUITheme) -ColorScheme dark -Content {
    PS >     New-MUIPaper -Sx @{ p = 3 } -Content {
    PS >         New-MUITypography -Variant h5 -Content 'Always dark'
    PS >         New-MUIButton -Content 'Action'
    PS >     }
    PS > }

    Forced scheme. Shows a panel in the dark color scheme, whichever scheme the user chose.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    New-MUITheme

    .LINK
    https://mui.com/material-ui/customization/theming/#nesting-the-theme
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param(
        [string]$Id = [Guid]::NewGuid().ToString(),
        [Parameter(Mandatory)]
        [System.Collections.IDictionary]$Theme,
        [ValidateSet('light', 'dark')]
        [string]$ColorScheme,
        [Parameter(Position = 0)]
        [Alias('Children')]
        [object]$Content
    )

    # The theme is sent as JSON so that the server keeps the exact key names, such as MuiButton.
    $Props = @{
        theme = @{ '$json' = ConvertTo-MUIThemeJson -Theme $Theme }
    }

    if ($ColorScheme) {
        $Props['colorScheme'] = $ColorScheme.ToLowerInvariant()
    }

    New-MUIDescriptor -Component 'PsuThemeProvider' -Id $Id -Props $Props -Content $Content
}

function New-MUIDefaultPropsProvider {
    <#
    .SYNOPSIS
    Changes the default props of components inside part of a page.

    .DESCRIPTION
    New-MUIDefaultPropsProvider sets the props that Material UI components inside its content use when a cmdlet does not set them, for example making every button inside a toolbar small and outlined. Props set on a component still win. Keys are Material UI component names, such as MuiButton or MuiTextField, and values are hashtables of props with their Material UI names.

    Default props are plain values: use them for appearance, such as variant, size, color or sx, not for event handlers or content. To set default props in the whole app, use New-MUITheme -Components instead.

    .PARAMETER Id
    The Id of the provider. A random Id is generated when it is not set.

    .PARAMETER Value
    The default props, keyed by Material UI component name, for example @{ MuiButton = @{ size = 'small'; variant = 'outlined' } }.

    .PARAMETER Content
    The components the default props apply to.

    .EXAMPLE
    PS > New-MUIDefaultPropsProvider -Value @{
    PS >     MuiButton    = @{ size = 'small'; variant = 'outlined' }
    PS >     MuiTextField = @{ size = 'small' }
    PS > } -Content {
    PS >     New-MUIStack -Direction row -Spacing 1 -Content {
    PS >         New-MUITextField -Label 'Search'
    PS >         New-MUIButton -Content 'Find'
    PS >         New-MUIButton -Content 'Clear'
    PS >     }
    PS > }

    Compact toolbar. Makes the buttons and text fields of a toolbar small.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    New-MUITheme

    .LINK
    https://mui.com/material-ui/customization/theme-components/#theme-default-props
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param(
        [string]$Id = [Guid]::NewGuid().ToString(),
        [Parameter(Mandatory)]
        [System.Collections.IDictionary]$Value,
        [Parameter(Position = 0)]
        [Alias('Children')]
        [object]$Content
    )

    $Props = @{
        value = @{ '$json' = ConvertTo-MUIThemeJson -Theme $Value }
    }

    New-MUIDescriptor -Component 'PsuDefaultPropsProvider' -Id $Id -Props $Props -Content $Content
}

function New-MUILocaleProvider {
    <#
    .SYNOPSIS
    Translates the built-in text of components inside part of a page.

    .DESCRIPTION
    New-MUILocaleProvider applies a Material UI locale to its content. The locale translates the text that components show on their own, such as the labels of New-MUITablePagination, New-MUIPagination, New-MUIRating, New-MUIAutocomplete and New-MUIAlert. Text passed to cmdlets is not translated. To translate the whole app, use New-MUIApp -Locale instead.

    .PARAMETER Id
    The Id of the provider. A random Id is generated when it is not set.

    .PARAMETER Locale
    The Material UI locale, such as deDE, frFR or jaJP. Names such as de-DE are accepted too.

    .PARAMETER Content
    The components the locale applies to.

    .EXAMPLE
    PS > New-MUILocaleProvider -Locale frFR -Content {
    PS >     New-MUITablePagination -Count 120 -Page 0 -RowsPerPage 10
    PS > }

    French. Shows the pagination labels of a table in French.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    New-MUIApp

    .LINK
    https://mui.com/material-ui/guides/localization/
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param(
        [string]$Id = [Guid]::NewGuid().ToString(),
        [Parameter(Mandatory)]
        [ArgumentCompleter({
                param($CommandName, $ParameterName, $WordToComplete)
                $Script:MUILocales | Where-Object { $_ -like "$WordToComplete*" }
            })]
        [string]$Locale,
        [Parameter(Position = 0)]
        [Alias('Children')]
        [object]$Content
    )

    $Props = @{
        locale = Resolve-MUILocale -Locale $Locale
    }

    New-MUIDescriptor -Component 'PsuLocaleProvider' -Id $Id -Props $Props -Content $Content
}

function New-MUIRtlProvider {
    <#
    .SYNOPSIS
    Shows part of a page from right to left.

    .DESCRIPTION
    New-MUIRtlProvider lays out its content from right to left, for languages such as Arabic, Hebrew and Persian. Text is aligned to the right, and components mirror their layout: the icon of a list item moves to the right, a drawer opens from the other side, and margins and paddings are swapped. To show the whole app from right to left, use New-MUIApp -Direction rtl instead.

    .PARAMETER Id
    The Id of the provider. A random Id is generated when it is not set.

    .PARAMETER Content
    The components to show from right to left.

    .EXAMPLE
    PS > New-MUIRtlProvider -Content {
    PS >     New-MUILocaleProvider -Locale arEG -Content {
    PS >         New-MUITextField -Label 'الاسم' -HelperText 'أدخل اسمك الكامل'
    PS >         New-MUISlider -DefaultValue 30
    PS >     }
    PS > }

    Arabic. Shows a text field and a slider from right to left, with Arabic built-in text.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    New-MUILocaleProvider

    .LINK
    https://mui.com/material-ui/customization/right-to-left/
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param(
        [string]$Id = [Guid]::NewGuid().ToString(),
        [Parameter(Position = 0)]
        [Alias('Children')]
        [object]$Content
    )

    New-MUIDescriptor -Component 'PsuRtlProvider' -Id $Id -Content $Content
}

function New-MUIMediaQuery {
    <#
    .SYNOPSIS
    Shows different content depending on the size or the settings of the screen.

    .DESCRIPTION
    New-MUIMediaQuery shows -Content while a CSS media query matches, and -Fallback otherwise. The query is a breakpoint of the theme (-Up, -Down, -Between or -Only) or any CSS media query (-Query), such as a query on the orientation of the screen or on the reduced motion setting. The content changes as soon as the window is resized; the server is not called. Use -OnChange to run a script when the query starts or stops matching.

    For styles that change with the screen size, such as a number of columns, use responsive values in sx props instead, for example @{ p = @{ xs = 1; md = 3 } }.

    .PARAMETER Id
    The Id of the media query. A random Id is generated when it is not set.

    .PARAMETER Query
    A CSS media query, for example '(orientation: portrait)' or '(prefers-reduced-motion: reduce)'.

    .PARAMETER Up
    Matches screens at least as wide as this breakpoint: xs, sm, md, lg or xl.

    .PARAMETER Down
    Matches screens narrower than this breakpoint.

    .PARAMETER Between
    Matches screens at least as wide as the first breakpoint and narrower than the second, for example sm, lg.

    .PARAMETER Only
    Matches screens from this breakpoint up to, but not including, the next one.

    .PARAMETER Content
    The components shown while the query matches.

    .PARAMETER Fallback
    The components shown while the query does not match.

    .PARAMETER OnChange
    A script that runs when the query starts or stops matching. $EventData is $true when it matches.

    .EXAMPLE
    PS > New-MUIMediaQuery -Up md -Content {
    PS >     New-MUITypography -Content 'Wide screen: the full table is shown.'
    PS > } -Fallback {
    PS >     New-MUITypography -Content 'Narrow screen: a compact list is shown.'
    PS > }

    Breakpoint. Shows different content on wide and narrow screens. Resize the window to see it change.

    .EXAMPLE
    PS > New-MUIMediaQuery -Query '(prefers-reduced-motion: reduce)' -Content {
    PS >     New-MUIAlert -Severity info -Content 'Animations are reduced.'
    PS > } -Fallback {
    PS >     New-MUICircularProgress
    PS > }

    CSS query. Shows a still message instead of an animation when the user asked the system to reduce motion.

    .EXAMPLE
    PS > New-MUIMediaQuery -Down sm -OnChange {
    PS >     Show-MUISnackbar -Message "Small screen: $EventData"
    PS > }

    Event. Tells the server when the screen becomes smaller or larger than the sm breakpoint.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    https://mui.com/material-ui/react-use-media-query/

    .LINK
    https://mui.com/material-ui/customization/breakpoints/
    #>
    [CmdletBinding(DefaultParameterSetName = 'Query')]
    [OutputType([hashtable])]
    param(
        [string]$Id = [Guid]::NewGuid().ToString(),
        [Parameter(Mandatory, ParameterSetName = 'Query', Position = 0)]
        [string]$Query,
        [Parameter(Mandatory, ParameterSetName = 'Up')]
        [ValidateSet('xs', 'sm', 'md', 'lg', 'xl')]
        [string]$Up,
        [Parameter(Mandatory, ParameterSetName = 'Down')]
        [ValidateSet('xs', 'sm', 'md', 'lg', 'xl')]
        [string]$Down,
        [Parameter(Mandatory, ParameterSetName = 'Between')]
        [ValidateSet('xs', 'sm', 'md', 'lg', 'xl')]
        [ValidateCount(2, 2)]
        [string[]]$Between,
        [Parameter(Mandatory, ParameterSetName = 'Only')]
        [ValidateSet('xs', 'sm', 'md', 'lg', 'xl')]
        [string]$Only,
        [Alias('Children')]
        [object]$Content,
        [object]$Fallback,
        [Endpoint]$OnChange
    )

    $Props = @{}
    switch ($PSCmdlet.ParameterSetName) {
        'Query' { $Props['query'] = $Query }
        'Up' { $Props['up'] = $Up.ToLowerInvariant() }
        'Down' { $Props['down'] = $Down.ToLowerInvariant() }
        'Between' { $Props['between'] = @($Between[0].ToLowerInvariant(), $Between[1].ToLowerInvariant()) }
        'Only' { $Props['only'] = $Only.ToLowerInvariant() }
    }

    if ($null -ne $Fallback) {
        $Props['fallback'] = ConvertTo-MUIContent -InputObject $Fallback
    }

    if ($OnChange) {
        $Props['onChange'] = Register-MUIEndpoint -Endpoint $OnChange -Id ($Id + 'onChange') -Cmdlet $PSCmdlet
    }

    New-MUIDescriptor -Component 'PsuMediaQuery' -Id $Id -Props $Props -Content $Content
}
