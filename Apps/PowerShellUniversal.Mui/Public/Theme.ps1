function New-MUITheme {
    <#
    .SYNOPSIS
    Creates a Material UI theme from a few colors and settings.

    .DESCRIPTION
    New-MUITheme builds the theme of an app: the brand colors, the background and text colors, the font, the roundness of corners and the spacing unit. Pass the result to New-MUIApp -Theme, return it from a theme.ps1 file next to the app script, apply it at run time with Set-MUITheme, or apply it to part of a page with New-MUIThemeProvider.

    Every theme has a light and a dark color scheme. -Primary, -Secondary and the status colors apply to both; the -Dark* parameters override a color in the dark scheme only. Material UI computes the light, dark and contrast text shades of each color.

    For anything the basic parameters do not cover, -Light and -Dark take a Material UI palette for each scheme, -Typography takes typography settings, -Components takes default props and style overrides of components, and -Advanced takes any theme option. These hashtables use the names of the Material UI theme documentation (https://mui.com/material-ui/customization/theming/) and are merged over the basic parameters. Browser-side functions, such as a style override that reads the theme, are written in JavaScript with New-MUIFunction.

    .PARAMETER BaseTheme
    A theme to start from, such as a theme returned by another New-MUITheme call. The other parameters are merged over it.

    .PARAMETER Primary
    The primary color, used by most components: any CSS color.

    .PARAMETER Secondary
    The secondary color: any CSS color.

    .PARAMETER Error
    The color of errors: any CSS color.

    .PARAMETER Warning
    The color of warnings: any CSS color.

    .PARAMETER Info
    The color of information: any CSS color.

    .PARAMETER Success
    The color of success: any CSS color.

    .PARAMETER DarkPrimary
    The primary color in the dark color scheme. Defaults to -Primary.

    .PARAMETER DarkSecondary
    The secondary color in the dark color scheme. Defaults to -Secondary.

    .PARAMETER Background
    The background color of the page in the light color scheme.

    .PARAMETER Paper
    The background color of surfaces such as cards, menus and dialogs in the light color scheme.

    .PARAMETER TextColor
    The main text color in the light color scheme.

    .PARAMETER DarkBackground
    The background color of the page in the dark color scheme.

    .PARAMETER DarkPaper
    The background color of surfaces in the dark color scheme.

    .PARAMETER DarkTextColor
    The main text color in the dark color scheme.

    .PARAMETER FontFamily
    The CSS font family of all text, for example "'Inter', sans-serif". Load web fonts with New-MUIApp -Stylesheets.

    .PARAMETER HeadingFontFamily
    The CSS font family of the h1 to h6 typography variants. Defaults to -FontFamily.

    .PARAMETER FontSize
    The base font size in pixels. Material UI scales every typography variant from it. Default: 14.

    .PARAMETER BorderRadius
    The radius of rounded corners in pixels. Default: 4. Use 0 for square corners.

    .PARAMETER Spacing
    The spacing unit in pixels. Spacing values in sx props and the spacing of New-MUIStack and New-MUIGrid are multiples of it. Default: 8.

    .PARAMETER ColorSchemes
    The color schemes the app offers: light, dark or both. With one scheme the color scheme toggle is hidden. Default: both.

    .PARAMETER Light
    A Material UI palette merged into the light color scheme, for example @{ primary = @{ main = '#1565c0'; contrastText = '#fff' }; divider = '#ccc' }.

    .PARAMETER Dark
    A Material UI palette merged into the dark color scheme.

    .PARAMETER Typography
    Material UI typography settings merged into the theme, for example @{ button = @{ textTransform = 'none' } }.

    .PARAMETER Components
    Default props and style overrides of components, keyed by the Material UI component name, for example @{ MuiButton = @{ defaultProps = @{ disableElevation = $true } } }.

    .PARAMETER Advanced
    Any Material UI theme options, merged over everything else. Use it for options without a parameter, such as breakpoints, transitions, zIndex or shadows.

    .EXAMPLE
    PS > New-MUITheme -Primary '#6750A4' -Secondary '#7D5260'

    Brand colors. Uses the brand colors in both color schemes.

    .EXAMPLE
    PS > New-MUITheme -Primary '#0d47a1' -DarkPrimary '#90caf9' -Background '#f4f6f8' -DarkBackground '#0b1929' -DarkPaper '#132f4c'

    Dark scheme. Uses a lighter primary color and a navy background in the dark color scheme.

    .EXAMPLE
    PS > New-MUITheme -FontFamily "'Inter', sans-serif" -FontSize 15 -BorderRadius 12 -Spacing 6

    Shape and type. Changes the font, the roundness of corners and the spacing unit.

    .EXAMPLE
    PS > New-MUITheme -Primary '#2e7d32' -ColorSchemes light -Components @{
    PS >     MuiButton = @{
    PS >         defaultProps   = @{ disableElevation = $true; variant = 'contained' }
    PS >         styleOverrides = @{ root = @{ textTransform = 'none'; borderRadius = 20 } }
    PS >     }
    PS > }

    Components. Offers only the light scheme and changes the default look of every button.

    .EXAMPLE
    PS > New-MUITheme -Advanced @{
    PS >     breakpoints = @{ values = @{ xs = 0; sm = 480; md = 768; lg = 1024; xl = 1440 } }
    PS >     components  = @{
    PS >         MuiCard = @{
    PS >             styleOverrides = @{
    PS >                 root = New-MUIFunction -Script '({ theme }) => ({ border: `1px solid ${theme.palette.divider}` })'
    PS >             }
    PS >         }
    PS >     }
    PS > }

    Advanced. Changes the breakpoints and gives every card a border that follows the color scheme.

    .OUTPUTS
    System.Collections.Specialized.OrderedDictionary

    .LINK
    New-MUIApp

    .LINK
    Set-MUITheme

    .LINK
    New-MUIThemeProvider

    .LINK
    https://mui.com/material-ui/customization/theming/
    #>
    [CmdletBinding()]
    [OutputType([System.Collections.Specialized.OrderedDictionary])]
    param(
        [System.Collections.IDictionary]$BaseTheme,
        [string]$Primary,
        [string]$Secondary,
        [string]$Error,
        [string]$Warning,
        [string]$Info,
        [string]$Success,
        [string]$DarkPrimary,
        [string]$DarkSecondary,
        [string]$Background,
        [string]$Paper,
        [string]$TextColor,
        [string]$DarkBackground,
        [string]$DarkPaper,
        [string]$DarkTextColor,
        [string]$FontFamily,
        [string]$HeadingFontFamily,
        [ValidateRange(8, 32)]
        [double]$FontSize,
        [ValidateRange(0, 64)]
        [double]$BorderRadius,
        [ValidateRange(1, 32)]
        [double]$Spacing,
        [ValidateSet('light', 'dark')]
        [string[]]$ColorSchemes = @('light', 'dark'),
        [System.Collections.IDictionary]$Light,
        [System.Collections.IDictionary]$Dark,
        [System.Collections.IDictionary]$Typography,
        [System.Collections.IDictionary]$Components,
        [System.Collections.IDictionary]$Advanced
    )

    $LightPalette = [ordered]@{}
    $DarkPalette = [ordered]@{}

    $Colors = [ordered]@{
        primary   = $Primary
        secondary = $Secondary
        error     = $Error
        warning   = $Warning
        info      = $Info
        success   = $Success
    }
    foreach ($Name in $Colors.Keys) {
        if ($Colors[$Name]) {
            $LightPalette[$Name] = [ordered]@{ main = $Colors[$Name] }
            $DarkPalette[$Name] = [ordered]@{ main = $Colors[$Name] }
        }
    }

    if ($DarkPrimary) { $DarkPalette['primary'] = [ordered]@{ main = $DarkPrimary } }
    if ($DarkSecondary) { $DarkPalette['secondary'] = [ordered]@{ main = $DarkSecondary } }

    $LightBackground = [ordered]@{}
    if ($Background) { $LightBackground['default'] = $Background }
    if ($Paper) { $LightBackground['paper'] = $Paper }
    if ($LightBackground.Count) { $LightPalette['background'] = $LightBackground }
    if ($TextColor) { $LightPalette['text'] = [ordered]@{ primary = $TextColor } }

    $DarkBackgroundColors = [ordered]@{}
    if ($DarkBackground) { $DarkBackgroundColors['default'] = $DarkBackground }
    if ($DarkPaper) { $DarkBackgroundColors['paper'] = $DarkPaper }
    if ($DarkBackgroundColors.Count) { $DarkPalette['background'] = $DarkBackgroundColors }
    if ($DarkTextColor) { $DarkPalette['text'] = [ordered]@{ primary = $DarkTextColor } }

    if ($Light) { $LightPalette = Merge-MUIThemeValue -Base $LightPalette -Override (ConvertTo-MUIThemeValue -InputObject $Light -Path 'Light') }
    if ($Dark) { $DarkPalette = Merge-MUIThemeValue -Base $DarkPalette -Override (ConvertTo-MUIThemeValue -InputObject $Dark -Path 'Dark') }

    $Schemes = [ordered]@{}
    foreach ($Scheme in 'light', 'dark') {
        if ($ColorSchemes -notcontains $Scheme) {
            # The client removes schemes set to false, so that the app only offers the others.
            $Schemes[$Scheme] = $false
            continue
        }

        $Palette = if ($Scheme -eq 'light') { $LightPalette } else { $DarkPalette }
        $Schemes[$Scheme] = [ordered]@{ palette = $Palette }
    }

    $Theme = [ordered]@{ colorSchemes = $Schemes }

    $TypographyOptions = [ordered]@{}
    if ($FontFamily) { $TypographyOptions['fontFamily'] = $FontFamily }
    if ($PSBoundParameters.ContainsKey('FontSize')) { $TypographyOptions['fontSize'] = $FontSize }
    if ($HeadingFontFamily) {
        foreach ($Variant in 'h1', 'h2', 'h3', 'h4', 'h5', 'h6') {
            $TypographyOptions[$Variant] = [ordered]@{ fontFamily = $HeadingFontFamily }
        }
    }
    if ($Typography) { $TypographyOptions = Merge-MUIThemeValue -Base $TypographyOptions -Override (ConvertTo-MUIThemeValue -InputObject $Typography -Path 'Typography') }
    if ($TypographyOptions.Count) { $Theme['typography'] = $TypographyOptions }

    if ($PSBoundParameters.ContainsKey('BorderRadius')) { $Theme['shape'] = [ordered]@{ borderRadius = $BorderRadius } }
    if ($PSBoundParameters.ContainsKey('Spacing')) { $Theme['spacing'] = $Spacing }
    if ($Components) { $Theme['components'] = ConvertTo-MUIThemeValue -InputObject $Components -Path 'Components' }

    if ($Advanced) {
        $Theme = Merge-MUIThemeValue -Base $Theme -Override (ConvertTo-MUIThemeValue -InputObject $Advanced -Path 'Advanced')
    }

    if ($BaseTheme) {
        $Base = ConvertTo-MUIThemeValue -InputObject $BaseTheme -Path 'BaseTheme'
        $Theme = Merge-MUIThemeValue -Base $Base -Override $Theme

        if (-not $PSBoundParameters.ContainsKey('ColorSchemes') -and $Base['colorSchemes'] -is [System.Collections.IDictionary]) {
            foreach ($Scheme in 'light', 'dark') {
                if ($Base['colorSchemes'][$Scheme] -is [bool] -and -not $Base['colorSchemes'][$Scheme]) {
                    $Theme['colorSchemes'][$Scheme] = $false
                }
            }
        }
    }

    $Theme
}

function Set-MUITheme {
    <#
    .SYNOPSIS
    Changes the theme of the app while it is open.

    .DESCRIPTION
    Set-MUITheme applies a theme created with New-MUITheme to the app in the browser of the current user, or of every user with -Broadcast. The page keeps its state; only its look changes. With -Merge, the theme is merged over the current one, so that a theme with only -Primary changes only the primary color.

    The change lasts until the page is reloaded or Reset-MUITheme is called. To keep a choice across visits, store it with Set-MUILocalStorage and apply it again when the page loads.

    .PARAMETER Theme
    The theme to apply, created with New-MUITheme.

    .PARAMETER Merge
    Merges the theme over the current theme instead of replacing it.

    .PARAMETER Broadcast
    Applies the theme in the browser of every user of the app.

    .EXAMPLE
    PS > New-MUIStack -Direction row -Spacing 1 -Content {
    PS >     foreach ($Color in '#1976d2', '#9c27b0', '#2e7d32', '#ed6c02') {
    PS >         New-MUIButton -Content $Color -Sx @{ bgcolor = $Color; color = '#fff' } -OnClick {
    PS >             Set-MUITheme -Theme (New-MUITheme -Primary $Color) -Merge
    PS >         }
    PS >     }
    PS > }

    Pick a color. Changes the primary color of the app to the color the user clicks.

    .EXAMPLE
    PS > New-MUISwitch -OnChange {
    PS >     if ($EventData) {
    PS >         Set-MUITheme -Theme (New-MUITheme -BorderRadius 0 -Spacing 6) -Merge
    PS >     }
    PS >     else {
    PS >         Reset-MUITheme
    PS >     }
    PS > }

    Compact mode. Switches between a compact look and the theme of the app.

    .OUTPUTS
    None.

    .LINK
    New-MUITheme

    .LINK
    Reset-MUITheme

    .LINK
    Get-MUITheme
    #>
    [CmdletBinding()]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0, ValueFromPipeline)]
        [System.Collections.IDictionary]$Theme,
        [Switch]$Merge,
        [Switch]$Broadcast
    )

    process {
        $ThemeJson = ConvertTo-MUIThemeJson -Theme $Theme
        # The data is sent as a JSON string so that the server keeps the exact key names, such as MuiButton.
        $Data = '{"merge":' + $Merge.IsPresent.ToString().ToLowerInvariant() + ',"theme":' + $ThemeJson + '}'
        Send-MUIMessage -Method 'setTheme' -Data $Data -Broadcast:$Broadcast
    }
}

function Get-MUITheme {
    <#
    .SYNOPSIS
    Returns the theme the app currently uses in the browser of the current user.

    .DESCRIPTION
    Get-MUITheme returns the theme options in use in the browser of the current user: the theme of the app with the changes made by Set-MUITheme. The result is a hashtable that can be changed and passed to Set-MUITheme or New-MUITheme -BaseTheme.

    .EXAMPLE
    PS > New-MUIButton -Content 'Show primary color' -OnClick {
    PS >     $Theme = Get-MUITheme
    PS >     Show-MUISnackbar -Message "Primary: $($Theme.colorSchemes.light.palette.primary.main)"
    PS > }

    Read the theme. Shows the primary color of the light color scheme, when the theme sets one.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    Set-MUITheme
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param()

    ConvertFrom-MUIJson -Json (Invoke-MUIMessageWithResult -Method 'getTheme' -Data '')
}

function Reset-MUITheme {
    <#
    .SYNOPSIS
    Restores the theme of the app after Set-MUITheme changed it.

    .DESCRIPTION
    Reset-MUITheme discards the changes made with Set-MUITheme and applies the theme of New-MUIApp again, in the browser of the current user or of every user with -Broadcast.

    .PARAMETER Broadcast
    Restores the theme in the browser of every user of the app.

    .EXAMPLE
    PS > New-MUIButton -Content 'Default theme' -OnClick {
    PS >     Reset-MUITheme
    PS > }

    Reset. Restores the theme of the app.

    .OUTPUTS
    None.

    .LINK
    Set-MUITheme
    #>
    [CmdletBinding()]
    [OutputType([void])]
    param(
        [Switch]$Broadcast
    )

    Send-MUIMessage -Method 'resetTheme' -Data '' -Broadcast:$Broadcast
}

function Set-MUIColorScheme {
    <#
    .SYNOPSIS
    Switches the app to the light or dark color scheme.

    .DESCRIPTION
    Set-MUIColorScheme switches the app to the light or the dark color scheme, or makes it follow the operating system, in the browser of the current user or of every user with -Broadcast. The browser remembers the choice, as when the user clicks the color scheme toggle.

    .PARAMETER ColorScheme
    The color scheme: light, dark or system.

    .PARAMETER Broadcast
    Switches the color scheme in the browser of every user of the app.

    .EXAMPLE
    PS > New-MUIButtonGroup -Content {
    PS >     New-MUIButton -Content 'Light' -OnClick { Set-MUIColorScheme -ColorScheme light }
    PS >     New-MUIButton -Content 'Dark' -OnClick { Set-MUIColorScheme -ColorScheme dark }
    PS >     New-MUIButton -Content 'System' -OnClick { Set-MUIColorScheme -ColorScheme system }
    PS > }

    Buttons. Switches the color scheme from buttons.

    .OUTPUTS
    None.

    .LINK
    Get-MUIColorScheme

    .LINK
    New-MUIColorSchemeToggle
    #>
    [CmdletBinding()]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [ValidateSet('light', 'dark', 'system')]
        [Alias('Mode')]
        [string]$ColorScheme,
        [Switch]$Broadcast
    )

    Send-MUIMessage -Method 'setColorScheme' -Data $ColorScheme.ToLowerInvariant() -Broadcast:$Broadcast
}

function Get-MUIColorScheme {
    <#
    .SYNOPSIS
    Returns the color scheme shown in the browser of the current user.

    .DESCRIPTION
    Get-MUIColorScheme returns light or dark: the color scheme the browser of the current user shows. With -Preference, it returns the choice of the user instead: light, dark or system.

    .PARAMETER Preference
    Returns the choice of the user, which is system when the app follows the operating system.

    .EXAMPLE
    PS > New-MUIButton -Content 'Which scheme?' -OnClick {
    PS >     Show-MUISnackbar -Message "Showing $(Get-MUIColorScheme), chosen: $(Get-MUIColorScheme -Preference)"
    PS > }

    Read the scheme. Shows the color scheme in use and the choice of the user.

    .OUTPUTS
    System.String

    .LINK
    Set-MUIColorScheme
    #>
    [CmdletBinding()]
    [OutputType([string])]
    param(
        [Switch]$Preference
    )

    $Result = ConvertFrom-MUIJson -Json (Invoke-MUIMessageWithResult -Method 'getColorScheme' -Data '')
    if ($null -eq $Result) {
        return $null
    }

    if ($Preference) {
        return $Result['mode']
    }

    $Result['colorScheme']
}
