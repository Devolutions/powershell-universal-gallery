function New-MUIApp {
    <#
    .SYNOPSIS
    Creates a PowerShell Universal app that renders with the Material UI app framework.

    .DESCRIPTION
    New-MUIApp defines an app: its title, pages, navigation, header, theme and app-wide behavior. Return its output from the app script. PowerShell Universal reads the Framework key of the result and serves the app with PowerShellUniversal.Mui.

    Pass -Content for a single-page app, or -Pages for an app with several pages created with New-MUIPage. Pages registered in the admin console for the app are added to -Pages automatically.

    Settings such as -Navigation, -HeaderContent, -Logo and the header colors apply to every page that does not set its own value.

    The theme comes from -Theme, or from a theme.ps1 file next to the app script that returns a theme created with New-MUITheme. Users switch between the light and dark color schemes with the toggle in the header unless -DisableColorSchemeToggle is set.

    .PARAMETER Title
    The title of the app, shown in the header and the browser tab.

    .PARAMETER Content
    The content of a single-page app. The script block runs for each user who loads the page and outputs components created with New-MUI* cmdlets.

    .PARAMETER Pages
    The pages of the app, created with New-MUIPage. Pages created with New-UDPage are converted.

    .PARAMETER Theme
    The theme of the app, created with New-MUITheme. A theme.ps1 file next to the app script takes precedence.

    .PARAMETER DefaultColorScheme
    The color scheme used when the user has not chosen one: light, dark or system. System follows the operating system setting.

    .PARAMETER DisableColorSchemeToggle
    Hides the button in the header that switches between the light and dark color schemes.

    .PARAMETER Scripts
    URLs of JavaScript files to load with the app.

    .PARAMETER Stylesheets
    URLs of CSS files to load with the app.

    .PARAMETER Logo
    The URL of an image shown at the start of the header.

    .PARAMETER HeaderPosition
    The CSS position of the header: fixed, absolute, sticky, static or relative. The default is sticky.

    .PARAMETER HeaderColor
    The text color of the header. Any CSS color, or a theme palette path such as primary.contrastText.

    .PARAMETER HeaderBackgroundColor
    The background color of the header. Any CSS color, or a theme palette path such as primary.dark.

    .PARAMETER NavigationLayout
    How the navigation drawer opens. Temporary shows a menu button that opens the drawer over the page; Permanent keeps the drawer open next to the page on wide screens.

    .PARAMETER Navigation
    The navigation shown in the drawer, created with New-MUINavigationItem. Components such as New-MUIDivider and New-MUIListSubheader may be mixed in. Without navigation, the drawer lists the pages the user is allowed to open.

    .PARAMETER LoadNavigation
    A script block that outputs the navigation when the user loads the app, for example to show items based on the user's roles. It takes precedence over -Navigation.

    .PARAMETER HideUserName
    Hides the user name and the user menu in the header.

    .PARAMETER HideNavigation
    Hides the navigation drawer and its menu button.

    .PARAMETER HeaderContent
    A script block that outputs components shown at the end of the header, before the user name.

    .PARAMETER PageNotFound
    A script block that outputs the content shown when the URL does not match a page.

    .PARAMETER NotAuthorized
    A script block that outputs the content shown when the user is not allowed to open the page.

    .PARAMETER Menu
    A script block that outputs components, usually New-MUIMenuItem, added to the user menu in the header.

    .PARAMETER SessionTimeoutContent
    A script block that outputs the content of the dialog shown when the session has expired. It runs once when the app starts.

    .PARAMETER Locale
    The Material UI locale that translates the built-in texts of components, such as the labels of New-MUITablePagination, for example deDE or frFR.

    .PARAMETER RightToLeft
    Lays out the app from right to left, for languages such as Arabic and Hebrew.

    .EXAMPLE
    PS > New-MUIApp -Title 'Hello' -Content {
    PS >     New-MUITypography -Variant h4 -Content 'Hello, world!'
    PS >     New-MUIButton -Variant contained -Content 'Click me' -OnClick { Show-MUISnackbar -Message 'Clicked' }
    PS > }

    Single-page app. Renders a heading and a button on one page.

    .EXAMPLE
    PS > $Pages = @(
    PS >     New-MUIPage -Name 'Home' -Icon Home -Content { New-MUITypography -Content 'Welcome' }
    PS >     New-MUIPage -Name 'Reports' -Icon BarChart -Content { New-MUITypography -Content 'Reports' }
    PS > )
    PS > New-MUIApp -Title 'Operations' -Pages $Pages -NavigationLayout Permanent

    Several pages. The drawer lists the pages and stays open on wide screens.

    .EXAMPLE
    PS > $Theme = New-MUITheme -Primary '#6750A4' -Secondary '#7D5260' -BorderRadius 12
    PS > New-MUIApp -Title 'Branded' -Theme $Theme -DefaultColorScheme dark -Content {
    PS >     New-MUIButton -Variant contained -Content 'Primary'
    PS > }

    Theme. Applies brand colors and rounder corners, and starts in the dark color scheme.

    .EXAMPLE
    PS > New-MUIApp -Title 'Admin' -Pages $Pages -LoadNavigation {
    PS >     New-MUINavigationItem -Text 'Home' -Url '/home' -Icon Home
    PS >     if ($Roles -contains 'Administrator') {
    PS >         New-MUINavigationItem -Text 'Settings' -Url '/settings' -Icon Settings
    PS >     }
    PS > } -HeaderContent {
    PS >     New-MUIIconButton -Content (New-MUIIcon -Icon Help) -Color inherit -OnClick { Invoke-MUIRedirect -Url 'https://docs.powershelluniversal.com' -OpenInNewWindow }
    PS > }

    Dynamic navigation and header content. Shows the Settings item to administrators only and adds a help button to the header.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    New-MUIPage

    .LINK
    New-MUINavigationItem

    .LINK
    New-MUITheme
    #>
    [CmdletBinding(DefaultParameterSetName = 'Content')]
    [OutputType([hashtable])]
    param(
        [Parameter(Position = 0)]
        [string]$Title = 'PowerShell Universal',
        [Parameter(Mandatory, Position = 1, ParameterSetName = 'Content')]
        [Endpoint]$Content,
        [Parameter(Mandatory, ParameterSetName = 'Pages')]
        [object[]]$Pages,
        [System.Collections.IDictionary]$Theme,
        [ValidateSet('light', 'dark', 'system')]
        [string]$DefaultColorScheme = 'system',
        [Alias('DisableThemeToggle')]
        [Switch]$DisableColorSchemeToggle,
        [string[]]$Scripts,
        [string[]]$Stylesheets,
        [string]$Logo,
        [ValidateSet('absolute', 'fixed', 'relative', 'static', 'sticky')]
        [string]$HeaderPosition,
        [string]$HeaderColor,
        [string]$HeaderBackgroundColor,
        [ValidateSet('Temporary', 'Permanent')]
        [string]$NavigationLayout = 'Temporary',
        [object]$Navigation,
        [Endpoint]$LoadNavigation,
        [Switch]$HideUserName,
        [Switch]$HideNavigation,
        [Endpoint]$HeaderContent,
        [Endpoint]$PageNotFound,
        [Endpoint]$NotAuthorized,
        [Endpoint]$Menu,
        [scriptblock]$SessionTimeoutContent,
        [ValidateSet('amET', 'arEG', 'arSA', 'arSD', 'azAZ', 'beBY', 'bgBG', 'bnBD', 'caES', 'csCZ', 'daDK', 'deDE', 'elGR', 'enUS', 'esES',
            'etEE', 'faIR', 'fiFI', 'frFR', 'heIL', 'hiIN', 'hrHR', 'huHU', 'hyAM', 'idID', 'isIS', 'itIT', 'jaJP', 'khKH', 'kkKZ',
            'koKR', 'kuCKB', 'kuLatn', 'mkMK', 'msMS', 'myMY', 'nbNO', 'neNP', 'nlNL', 'nnNO', 'plPL', 'psAF', 'ptBR', 'ptPT', 'roRO',
            'ruRU', 'siLK', 'skSK', 'srRS', 'svSE', 'thTH', 'tlTL', 'trTR', 'ukUA', 'urPK', 'uzUZ', 'viVN', 'zhCN', 'zhHK', 'zhTW')]
        [string]$Locale,
        [Switch]$RightToLeft
    )

    $Configuration = $null -ne $PSUConfiguration

    if (-not $Configuration) {
        if ($HeaderContent) {
            $HeaderContent.Register('DashboardHeaderContent', $PSCmdlet)
        }

        if ($LoadNavigation) {
            $LoadNavigation.Register('DashboardLoadNavigation', $PSCmdlet)
        }

        if ($PageNotFound) {
            $PageNotFound.Register('PageNotFound', [string[]]$null, $PSCmdlet)
        }

        if ($NotAuthorized) {
            $NotAuthorized.Register('NotAuthorized', [string[]]$null, $PSCmdlet)
        }

        if ($Menu) {
            $Menu.Register('DashboardMenu', [string[]]$null, $PSCmdlet)
        }
    }

    $PageList = [System.Collections.Generic.List[object]]::new()
    $PageNames = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)

    if ($PSCmdlet.ParameterSetName -eq 'Content') {
        Add-MUIPage -List $PageList -Names $PageNames -InputObject (New-MUIPage -Name $Title -Url 'Home' -Content $Content)
    }
    else {
        Add-MUIPage -List $PageList -Names $PageNames -InputObject $Pages

        if (Get-Command -Name Get-UDPage -ErrorAction SilentlyContinue) {
            try {
                Add-MUIPage -List $PageList -Names $PageNames -InputObject @(Get-UDPage -AutoInclude -ErrorAction Stop)
            }
            catch {
                Write-Warning "Failed to load the pages registered for the app: $($_.Exception.Message)"
            }
        }
    }

    $ThemeRoot = $MyInvocation.PSScriptRoot
    if (-not [string]::IsNullOrEmpty($ThemeRoot)) {
        $ThemeFile = Join-Path $ThemeRoot 'theme.ps1'
        if (Test-Path -LiteralPath $ThemeFile -PathType Leaf) {
            $FileTheme = & $ThemeFile
            if ($FileTheme -is [System.Collections.IDictionary]) {
                $Theme = $FileTheme
            }
        }
    }

    $SessionTimeout = $null
    if ($SessionTimeoutContent) {
        $SessionTimeout = ConvertTo-MUIContent -InputObject $SessionTimeoutContent
    }

    @{
        Framework                = 'PowerShellUniversal.Mui'
        title                    = $Title
        pages                    = $PageList.ToArray()
        theme                    = if ($Theme) { ConvertTo-MUIThemeJson -Theme $Theme } else { $null }
        defaultColorScheme       = $DefaultColorScheme.ToLowerInvariant()
        disableColorSchemeToggle = $DisableColorSchemeToggle.IsPresent
        scripts                  = $Scripts
        stylesheets              = $Stylesheets
        logo                     = $Logo
        headerPosition           = if ($HeaderPosition) { $HeaderPosition.ToLowerInvariant() } else { $null }
        headerColor              = $HeaderColor
        headerBackgroundColor    = $HeaderBackgroundColor
        navigationLayout         = $NavigationLayout.ToLowerInvariant()
        navigation               = ConvertTo-MUINavigation -InputObject $Navigation
        loadNavigation           = $null -ne $LoadNavigation
        hideUserName             = $HideUserName.IsPresent
        hideNavigation           = $HideNavigation.IsPresent
        headerContent            = $null -ne $HeaderContent
        pageNotFound             = $null -ne $PageNotFound
        notAuthorized            = $null -ne $NotAuthorized
        menu                     = $null -ne $Menu
        sessionTimeout           = $SessionTimeout
        locale                   = Resolve-MUILocale -Locale $Locale
        rightToLeft              = $RightToLeft.IsPresent
    }
}

function New-MUIPage {
    <#
    .SYNOPSIS
    Creates a page of an app that uses the Material UI app framework.

    .DESCRIPTION
    New-MUIPage defines a page: its name, URL, content and the header and navigation shown with it. Pass the pages to New-MUIApp -Pages, or return a page from a page file registered for the app in the admin console.

    The content script block runs each time a user opens the page. It can read the query string from $Query, the user from $User and $Roles, and URL variables from the URL: a page with -Url '/users/:name' receives the value of :name in $Name.

    Settings that are not set, such as -Navigation, -Logo and the header colors, fall back to the values of New-MUIApp.

    .PARAMETER Name
    The name of the page, shown in the navigation and the header. The URL is derived from the name when -Url is not set.

    .PARAMETER Content
    The content of the page. The script block runs for each user who opens the page and outputs components created with New-MUI* cmdlets.

    .PARAMETER Url
    The URL of the page relative to the app, such as /reports. Segments that start with a colon, such as /users/:name, are variables passed to the content script block.

    .PARAMETER Title
    The title shown in the header and the browser tab. Defaults to the name.

    .PARAMETER Description
    A description of the page, for your own reference.

    .PARAMETER Icon
    The icon shown next to the page in the navigation: the name of a Material icon, such as Home, or a component such as New-MUIIcon or New-MUIAvatar.

    .PARAMETER Role
    The roles allowed to open the page. Administrators are always allowed. Users without one of the roles see the not-authorized content and do not see the page in the navigation.

    .PARAMETER DefaultHomePage
    Opens this page when the user opens the root URL of the app. Without it, the first page is the home page.

    .PARAMETER Blank
    Shows the page without the header and the navigation, for example for a login or kiosk page.

    .PARAMETER HideNavigation
    Hides the navigation drawer and its menu button on this page.

    .PARAMETER HideUserName
    Hides the user name and the user menu in the header on this page.

    .PARAMETER NavigationLayout
    How the navigation drawer opens on this page. Temporary shows a menu button that opens the drawer over the page; Permanent keeps the drawer open next to the page on wide screens.

    .PARAMETER Navigation
    The navigation shown in the drawer on this page, created with New-MUINavigationItem.

    .PARAMETER LoadNavigation
    A script block that outputs the navigation of this page when it loads. It takes precedence over -Navigation.

    .PARAMETER HeaderContent
    A script block that outputs components shown at the end of the header on this page.

    .PARAMETER LoadTitle
    A script block that outputs the title of the page when it loads, for example to include a URL variable.

    .PARAMETER Logo
    The URL of an image shown at the start of the header on this page.

    .PARAMETER HeaderPosition
    The CSS position of the header on this page: fixed, absolute, sticky, static or relative.

    .PARAMETER HeaderColor
    The text color of the header on this page. Any CSS color, or a theme palette path such as primary.contrastText.

    .PARAMETER HeaderBackgroundColor
    The background color of the header on this page. Any CSS color, or a theme palette path such as primary.dark.

    .PARAMETER Static
    Runs the content script block once, when the app starts, instead of each time a user opens the page. Use it for pages that are the same for every user.

    .PARAMETER Id
    The Id of the page. A random Id is generated when it is not set.

    .EXAMPLE
    PS > New-MUIPage -Name 'Dashboard' -Icon Dashboard -Content {
    PS >     New-MUITypography -Variant h4 -Content 'Dashboard'
    PS > }

    Simple page. Shown in the navigation as Dashboard with a dashboard icon, at the URL /Dashboard.

    .EXAMPLE
    PS > New-MUIPage -Name 'User' -Url '/users/:name' -LoadTitle { "User $Name" } -Content {
    PS >     New-MUITypography -Content "Details of $Name"
    PS > }

    URL variables. Opening /users/alice sets $Name to alice in the content and title script blocks.

    .EXAMPLE
    PS > New-MUIPage -Name 'Settings' -Icon Settings -Role 'Administrator' -Content {
    PS >     New-MUISwitch -Id 'maintenance' -Checked:$false
    PS > }

    Roles. Only administrators see and open the page.

    .EXAMPLE
    PS > New-MUIPage -Name 'Login' -Blank -Content {
    PS >     New-MUIContainer -MaxWidth xs -Content { New-MUITextField -Label 'User name' -FullWidth }
    PS > }

    Blank page. Shows the content without the header and the navigation.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    New-MUIApp

    .LINK
    New-MUINavigationItem
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$Name,
        [Parameter(Mandatory, Position = 1)]
        [Endpoint]$Content,
        [string]$Url,
        [string]$Title,
        [string]$Description,
        [object]$Icon,
        [string[]]$Role,
        [Switch]$DefaultHomePage,
        [Switch]$Blank,
        [Switch]$HideNavigation,
        [Switch]$HideUserName,
        [ValidateSet('Temporary', 'Permanent')]
        [string]$NavigationLayout,
        [object]$Navigation,
        [Endpoint]$LoadNavigation,
        [Endpoint]$HeaderContent,
        [Endpoint]$LoadTitle,
        [string]$Logo,
        [ValidateSet('absolute', 'fixed', 'relative', 'static', 'sticky')]
        [string]$HeaderPosition,
        [string]$HeaderColor,
        [string]$HeaderBackgroundColor,
        [Switch]$Static,
        [string]$Id = [Guid]::NewGuid().ToString()
    )

    if ([string]::IsNullOrWhiteSpace($Url)) {
        $Url = Get-MUIPageUrl -Name $Name
    }
    elseif (-not $Url.StartsWith('/')) {
        $Url = '/' + $Url
    }

    $RuntimeRoles = $Role
    $Configuration = $null -ne $PSUConfiguration
    if (-not $Configuration -and $null -ne $Role -and $Role -cnotcontains 'Administrator') {
        $RuntimeRoles = [string[]]($Role + 'Administrator')
    }

    if (-not $Configuration) {
        $Content.Register($Id, [string[]]$RuntimeRoles, $PSCmdlet, @{ UDPage = $Name }, $false, $null, $Static.IsPresent)

        if ($LoadNavigation) {
            $LoadNavigation.Register('nav' + $Id, [string[]]$RuntimeRoles, $PSCmdlet)
        }

        if ($HeaderContent) {
            $HeaderContent.Register('headerContent' + $Id, [string[]]$RuntimeRoles, $PSCmdlet)
        }

        if ($LoadTitle) {
            $LoadTitle.Register('title' + $Id, [string[]]$RuntimeRoles, $PSCmdlet)
        }

        foreach ($Callback in @($Content, $LoadNavigation, $HeaderContent, $LoadTitle)) {
            if ($null -ne $Callback -and @($Callback.Role | Where-Object { -not [string]::IsNullOrEmpty($_) }).Count -gt 0 -and $Callback.Role -cnotcontains 'Administrator') {
                $Callback.Role = [string[]]($Callback.Role + 'Administrator')
            }
        }
    }

    @{
        type                  = 'page'
        id                    = $Id
        name                  = $Name
        url                   = $Url
        title                 = $Title
        description           = $Description
        icon                  = ConvertTo-MUIPageIcon -Icon $Icon
        defaultHomePage       = if ($DefaultHomePage) { $true } else { $null }
        blank                 = if ($Blank) { $true } else { $null }
        hideNavigation        = if ($HideNavigation) { $true } else { $null }
        hideUserName          = if ($HideUserName) { $true } else { $null }
        navigation            = ConvertTo-MUINavigation -InputObject $Navigation
        navigationLayout      = if ($NavigationLayout) { $NavigationLayout.ToLowerInvariant() } else { $null }
        loadNavigation        = $null -ne $LoadNavigation
        headerContent         = $null -ne $HeaderContent
        loadTitle             = $null -ne $LoadTitle
        logo                  = $Logo
        headerPosition        = if ($HeaderPosition) { $HeaderPosition.ToLowerInvariant() } else { $null }
        headerColor           = $HeaderColor
        headerBackgroundColor = $HeaderBackgroundColor
        role                  = $RuntimeRoles
    }
}

function New-MUINavigationItem {
    <#
    .SYNOPSIS
    Creates an item of the navigation drawer of an app.

    .DESCRIPTION
    New-MUINavigationItem creates a link in the navigation drawer. An item opens a page of the app with -Url, an external address with -Href, or runs a script block with -OnClick. Items with -Children expand to show nested items.

    Pass the items to the -Navigation parameter of New-MUIApp or New-MUIPage, or output them from a -LoadNavigation script block. Components such as New-MUIDivider and New-MUIListSubheader can be mixed with the items.

    .PARAMETER Text
    The text of the item.

    .PARAMETER Url
    The URL of a page of the app to open, such as /reports.

    .PARAMETER Href
    An external address to open, such as https://devolutions.net.

    .PARAMETER OpenInNewWindow
    Opens -Href or -Url in a new browser tab.

    .PARAMETER Icon
    The icon shown before the text: the name of a Material icon, such as Home, or a component such as New-MUIIcon or New-MUIAvatar.

    .PARAMETER SecondaryText
    A second line of smaller text below the text.

    .PARAMETER Children
    Nested items, shown when the item is expanded. A script block that outputs items, or an array of items.

    .PARAMETER Expanded
    Shows the nested items when the navigation first renders.

    .PARAMETER Role
    The roles that see the item. Without roles, every user sees it. Administrators always see it.

    .PARAMETER Disabled
    Shows the item but prevents clicking it.

    .PARAMETER OnClick
    A script block that runs on the server when the item is clicked.

    .PARAMETER Id
    The Id of the item. A random Id is generated when it is not set.

    .EXAMPLE
    PS > New-MUIApp -Title 'Docs' -Pages $Pages -Navigation @(
    PS >     New-MUINavigationItem -Text 'Home' -Url '/home' -Icon Home
    PS >     New-MUINavigationItem -Text 'Reports' -Icon BarChart -Expanded -Children {
    PS >         New-MUINavigationItem -Text 'Daily' -Url '/reports/daily'
    PS >         New-MUINavigationItem -Text 'Monthly' -Url '/reports/monthly'
    PS >     }
    PS >     New-MUIDivider
    PS >     New-MUINavigationItem -Text 'Devolutions' -Href 'https://devolutions.net' -Icon OpenInNew -OpenInNewWindow
    PS > )

    Nested navigation. Groups two report pages under an expandable item and adds an external link after a divider.

    .EXAMPLE
    PS > New-MUINavigationItem -Text 'Clear cache' -Icon DeleteSweep -OnClick {
    PS >     Show-MUISnackbar -Message 'The cache was cleared.' -Severity success
    PS > }

    Action item. Runs a script block instead of opening a page.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    New-MUIApp

    .LINK
    New-MUIPage
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$Text,
        [Parameter(Position = 1)]
        [string]$Url,
        [string]$Href,
        [Switch]$OpenInNewWindow,
        [object]$Icon,
        [string]$SecondaryText,
        [object]$Children,
        [Switch]$Expanded,
        [string[]]$Role,
        [Switch]$Disabled,
        [Endpoint]$OnClick,
        [string]$Id = [Guid]::NewGuid().ToString()
    )

    if ($Url -and -not $Url.StartsWith('/')) {
        $Url = '/' + $Url
    }

    $Item = @{
        type = 'navItem'
        id   = $Id
        text = $Text
    }

    if ($Url) { $Item['url'] = $Url }
    if ($Href) { $Item['href'] = $Href }
    if ($OpenInNewWindow) { $Item['openInNewWindow'] = $true }
    if ($null -ne $Icon) { $Item['icon'] = ConvertTo-MUIPageIcon -Icon $Icon }
    if ($SecondaryText) { $Item['secondaryText'] = $SecondaryText }
    if ($null -ne $Children) { $Item['children'] = ConvertTo-MUINavigation -InputObject $Children }
    if ($Expanded) { $Item['expanded'] = $true }
    if ($Role) { $Item['role'] = $Role }
    if ($Disabled) { $Item['disabled'] = $true }
    if ($OnClick) { $Item['onClick'] = Register-MUIEndpoint -Endpoint $OnClick -Id $Id -Cmdlet $PSCmdlet }

    $Item
}
