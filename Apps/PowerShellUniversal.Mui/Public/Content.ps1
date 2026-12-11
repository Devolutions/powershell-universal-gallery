function New-MUIFunction {
    <#
    .SYNOPSIS
    Wraps JavaScript source so that a property receives a function that runs in the browser.

    .DESCRIPTION
    Some Material UI properties expect a function that runs in the browser, for example -GetOptionLabel on New-MUIAutocomplete, -ValueLabelFormat on New-MUISlider or a style rule that depends on the theme. New-MUIFunction wraps the JavaScript source of such a function.

    The source is an expression that evaluates to a function, usually an arrow function. It can use React, Mui (the @mui/material exports) and h (React.createElement). PowerShell script blocks cannot be used for these properties because they run on the server.

    .PARAMETER Script
    The JavaScript source of the function, for example '(value) => value + " °C"'.

    .EXAMPLE
    PS > New-MUISlider -DefaultValue 20 -ValueLabelDisplay on -ValueLabelFormat (New-MUIFunction -Script '(value) => value + " °C"')

    Value label. Shows the slider value followed by a unit.

    .EXAMPLE
    PS > New-MUIBox -Sx @{ p = 2; bgcolor = (New-MUIFunction -Script '(theme) => theme.palette.mode === "dark" ? "grey.900" : "grey.100"') } -Content 'Shaded box'

    Theme-dependent style. Picks a background color that depends on the color scheme.

    .EXAMPLE
    PS > New-MUIAutocomplete -Options @(@{ label = 'Apple' }, @{ label = 'Banana' }) -RenderInput (New-MUIFunction -Script '(params) => h(Mui.TextField, { ...params, label: "Fruit" })')

    Render function. Renders the input of an autocomplete with React in the browser.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    New-MUIElement
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [ValidateNotNullOrEmpty()]
        [string]$Script
    )

    @{ '$fn' = $Script }
}

function New-MUIElement {
    <#
    .SYNOPSIS
    Creates an HTML or SVG element.

    .DESCRIPTION
    New-MUIElement renders any HTML or SVG element, such as div, img, code or circle, with the attributes and children you provide. Use it for content that Material UI does not cover, or inside components that expect native elements, such as New-MUINativeSelect (option) or New-MUISvgIcon (path).

    Attribute names use the React names: className instead of class, htmlFor instead of for, and camelCase for SVG attributes such as strokeWidth. The style attribute takes a hashtable. Attributes that start with on followed by an upper-case letter, such as onClick, take a script block that runs on the server.

    .PARAMETER Tag
    The name of the element, for example div, span, img or path.

    .PARAMETER Id
    The Id of the element. Use it with Set-MUIComponent and the other component cmdlets. A random Id is generated when it is not set.

    .PARAMETER Attributes
    The attributes of the element, for example @{ src = '/logo.png'; alt = 'Logo' }.

    .PARAMETER Content
    The children of the element: text, components or a script block that returns them.

    .EXAMPLE
    PS > New-MUIElement -Tag img -Attributes @{ src = 'https://mui.com/static/images/image-list/honey.jpg'; alt = 'Honey'; style = @{ width = 200; borderRadius = 8 } }

    Image. Shows an image with rounded corners.

    .EXAMPLE
    PS > New-MUIElement -Tag ul -Content {
    PS >     'Alpha', 'Beta', 'Gamma' | ForEach-Object { New-MUIElement -Tag li -Content $_ }
    PS > }

    List. Builds an HTML list from data.

    .EXAMPLE
    PS > New-MUIElement -Tag button -Attributes @{
    PS >     className = 'plain-button'
    PS >     onClick   = { Show-MUISnackbar -Message 'Clicked' }
    PS > } -Content 'Plain button'

    Event. Runs a script block on the server when a native button is clicked.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    New-MUIHtml
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [ValidatePattern('^[A-Za-z][A-Za-z0-9\-:.]*$')]
        [string]$Tag,
        [string]$Id = [Guid]::NewGuid().ToString(),
        [hashtable]$Attributes,
        [Parameter(Position = 1)]
        [Alias('Children')]
        [object]$Content
    )

    $Converted = @{}
    if ($Attributes) {
        foreach ($Key in @($Attributes.Keys)) {
            $Name = [string]$Key
            $Value = $Attributes[$Key]
            if ($null -eq $Value) {
                continue
            }

            $IsHandler = $Value -is [scriptblock] -or $Value.GetType().FullName -eq 'UniversalDashboard.Models.Endpoint'
            if ($IsHandler -and $Name -cmatch '^on[A-Z]') {
                $Converted[(ConvertTo-MUIKey $Name)] = Register-MUIEndpoint -Endpoint $Value -Id ($Id + $Name) -Cmdlet $PSCmdlet
            }
            elseif ($IsHandler) {
                throw "The '$Name' attribute takes a script block only when its name starts with 'on', such as onClick."
            }
            else {
                $Converted[(ConvertTo-MUIKey $Name)] = ConvertTo-MUIValue -InputObject $Value
            }
        }
    }

    New-MUIDescriptor -Component 'PsuElement' -Id $Id -Props @{
        tag        = $Tag
        attributes = $Converted
    } -Content $Content
}

function New-MUIHtml {
    <#
    .SYNOPSIS
    Renders a string of HTML.

    .DESCRIPTION
    New-MUIHtml inserts HTML markup into the page as is. The markup is not sanitized: never pass text that users or other untrusted sources can control, because scripts and event attributes in it run in the browser of every user who sees it. Use New-MUITypography or New-MUIElement for untrusted text.

    .PARAMETER Markup
    The HTML to render.

    .PARAMETER Id
    The Id of the element. Use it with Set-MUIComponent and the other component cmdlets. A random Id is generated when it is not set.

    .PARAMETER Tag
    The element that contains the markup, for example div or span. Default: div.

    .PARAMETER Sx
    Styles applied to the containing element, as for the sx prop of Material UI components.

    .EXAMPLE
    PS > New-MUIHtml -Markup '<p>Some <strong>bold</strong> and <em>italic</em> text.</p>'

    Markup. Renders a paragraph with formatting.

    .EXAMPLE
    PS > New-MUIHtml -Tag span -Sx @{ color = 'primary.main' } -Markup '&copy; Contoso'

    Styled container. Renders an entity inside a span with the primary color.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    New-MUIElement
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [AllowEmptyString()]
        [string]$Markup,
        [string]$Id = [Guid]::NewGuid().ToString(),
        [ValidatePattern('^[A-Za-z][A-Za-z0-9\-]*$')]
        [string]$Tag = 'div',
        [object]$Sx
    )

    $Props = @{
        html = $Markup
        tag  = $Tag
    }

    if ($null -ne $Sx) {
        $Props['sx'] = ConvertTo-MUIValue -InputObject $Sx
    }

    New-MUIDescriptor -Component 'PsuHtml' -Id $Id -Props $Props
}

function New-MUIDatePicker {
    <#
    .SYNOPSIS
    Creates a text field for picking a date, a time, or both.

    .DESCRIPTION
    New-MUIDatePicker creates a Material UI text field that uses the date and time picker built into the browser. It needs no licensed component. Choose what to pick with -Type: date, time, datetime, month or week.

    The value is a string in the format of the HTML input: yyyy-MM-dd for date, HH:mm for time, yyyy-MM-ddTHH:mm for datetime, yyyy-MM for month and yyyy-Www for week. -Value, -Minimum and -Maximum also accept [datetime] values, which are converted to that format. $EventData in -OnChange and the value submitted by New-MUIForm use the same format; convert them with [datetime]::Parse() or Get-Date.

    .PARAMETER Id
    The Id of the field. New-MUIForm submits the value under this Id. A random Id is generated when it is not set.

    .PARAMETER Label
    The label of the field.

    .PARAMETER Type
    What the user picks: date, time, datetime, month or week. Default: date.

    .PARAMETER Value
    The initial value: a [datetime] or a string in the format of -Type.

    .PARAMETER Minimum
    The earliest value the user can pick: a [datetime] or a string in the format of -Type.

    .PARAMETER Maximum
    The latest value the user can pick: a [datetime] or a string in the format of -Type.

    .PARAMETER Step
    The step between values: seconds for time and datetime, days for date, months for month and weeks for week.

    .PARAMETER OnChange
    Runs when the value changes. $EventData contains the new value as a string, or an empty string when the field is cleared.

    .PARAMETER Variant
    The variant of the field: outlined, filled or standard. Default: outlined.

    .PARAMETER Size
    The size of the field: small or medium. Default: medium.

    .PARAMETER Color
    The color of the field when it has focus: primary, secondary, error, info, success or warning.

    .PARAMETER Margin
    The vertical space around the field: none, dense or normal.

    .PARAMETER HelperText
    A hint shown below the field.

    .PARAMETER Name
    The name of the input element.

    .PARAMETER FullWidth
    Makes the field as wide as its container.

    .PARAMETER Disabled
    Disables the field.

    .PARAMETER Required
    Marks the field as required.

    .PARAMETER ReadOnly
    Shows the value without letting the user change it.

    .PARAMETER Error
    Shows the field in the error state.

    .PARAMETER Sx
    Styles applied to the field, as for the sx prop of Material UI components.

    .EXAMPLE
    PS > New-MUIDatePicker -Label 'Start date' -Value (Get-Date) -OnChange {
    PS >     Show-MUISnackbar -Message "Picked $EventData"
    PS > }

    Date. Starts on today and shows the date the user picks.

    .EXAMPLE
    PS > New-MUIDatePicker -Type time -Label 'Alarm' -Value '07:30' -Step 300

    Time. Picks a time in steps of five minutes.

    .EXAMPLE
    PS > New-MUIDatePicker -Type datetime -Label 'Appointment' -Minimum (Get-Date) -Maximum (Get-Date).AddDays(30) -FullWidth

    Range. Picks a date and time in the next 30 days.

    .EXAMPLE
    PS > New-MUIForm -Content {
    PS >     New-MUIDatePicker -Id 'birthday' -Label 'Birthday' -Required
    PS > } -OnSubmit {
    PS >     $Age = [int](((Get-Date) - [datetime]::Parse($EventData.birthday)).TotalDays / 365.25)
    PS >     New-MUITypography -Content "You are $Age years old."
    PS > }

    Form. Reads the picked date when the form is submitted.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    New-MUITextField

    .LINK
    New-MUIForm
    #>
    [CmdletBinding()]
    [Alias('New-MUITimePicker', 'New-MUIDateTimePicker')]
    [OutputType([hashtable])]
    param(
        [string]$Id = [Guid]::NewGuid().ToString(),
        [Parameter(Position = 0)]
        [string]$Label,
        [ValidateSet('date', 'time', 'datetime', 'month', 'week')]
        [string]$Type,
        [Alias('DefaultValue')]
        [object]$Value,
        [Alias('Min')]
        [object]$Minimum,
        [Alias('Max')]
        [object]$Maximum,
        [ValidateRange(1, [int]::MaxValue)]
        [int]$Step,
        [Endpoint]$OnChange,
        [ValidateSet('outlined', 'filled', 'standard')]
        [string]$Variant = 'outlined',
        [ValidateSet('small', 'medium')]
        [string]$Size,
        [ValidateSet('primary', 'secondary', 'error', 'info', 'success', 'warning')]
        [string]$Color,
        [ValidateSet('none', 'dense', 'normal')]
        [string]$Margin,
        [object]$HelperText,
        [string]$Name,
        [Switch]$FullWidth,
        [Switch]$Disabled,
        [Switch]$Required,
        [Switch]$ReadOnly,
        [Switch]$Error,
        [object]$Sx
    )

    if (-not $Type) {
        # The aliases choose the default type, so that New-MUITimePicker picks a time.
        $Type = switch ($MyInvocation.InvocationName) {
            'New-MUITimePicker' { 'time' }
            'New-MUIDateTimePicker' { 'datetime' }
            default { 'date' }
        }
    }

    $Props = @{
        type      = $Type.ToLowerInvariant()
        variant   = $Variant.ToLowerInvariant()
        fullWidth = $FullWidth.IsPresent
        disabled  = $Disabled.IsPresent
        required  = $Required.IsPresent
        readOnly  = $ReadOnly.IsPresent
        error     = $Error.IsPresent
    }

    if ($Label) { $Props['label'] = $Label }
    if ($Name) { $Props['name'] = $Name }
    if ($Size) { $Props['size'] = $Size.ToLowerInvariant() }
    if ($Color) { $Props['color'] = $Color.ToLowerInvariant() }
    if ($Margin) { $Props['margin'] = $Margin.ToLowerInvariant() }
    if ($PSBoundParameters.ContainsKey('Step')) { $Props['step'] = $Step }
    if ($null -ne $Value) { $Props['value'] = ConvertTo-MUIDateInputValue -Value $Value -Type $Type }
    if ($null -ne $Minimum) { $Props['min'] = ConvertTo-MUIDateInputValue -Value $Minimum -Type $Type }
    if ($null -ne $Maximum) { $Props['max'] = ConvertTo-MUIDateInputValue -Value $Maximum -Type $Type }
    if ($null -ne $HelperText) { $Props['helperText'] = ConvertTo-MUIContent -InputObject $HelperText -Unwrap }
    if ($null -ne $Sx) { $Props['sx'] = ConvertTo-MUIValue -InputObject $Sx }
    if ($OnChange) { $Props['onChange'] = Register-MUIEndpoint -Endpoint $OnChange -Id ($Id + 'onChange') -Cmdlet $PSCmdlet }

    New-MUIDescriptor -Component 'PsuDatePicker' -Id $Id -Props $Props
}

function New-MUIColorSchemeToggle {
    <#
    .SYNOPSIS
    Creates a control that switches the app between the light and dark color schemes.

    .DESCRIPTION
    New-MUIColorSchemeToggle lets users switch between the light and dark color schemes of the theme, and optionally back to the scheme of their operating system. The choice is saved in the browser. New-MUIApp shows this toggle in the header unless -DisableColorSchemeToggle is set; use this cmdlet to put one elsewhere, for example in a settings page.

    .PARAMETER Id
    The Id of the control. A random Id is generated when it is not set.

    .PARAMETER Variant
    The appearance of the control: icon (an icon button that cycles through the schemes) or buttons (a group of toggle buttons). Default: icon.

    .PARAMETER IncludeSystem
    Adds the scheme of the operating system as a choice.

    .PARAMETER Size
    The size of the control: small, medium or large. Default: medium.

    .PARAMETER Color
    The color of the control. Default: inherit.

    .PARAMETER Sx
    Styles applied to the control, as for the sx prop of Material UI components.

    .EXAMPLE
    PS > New-MUIColorSchemeToggle

    Icon. Shows a button that switches between light and dark.

    .EXAMPLE
    PS > New-MUIColorSchemeToggle -Variant buttons -IncludeSystem -Size small

    Buttons. Shows light, system and dark as toggle buttons.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    Set-MUIColorScheme

    .LINK
    New-MUITheme
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param(
        [string]$Id = [Guid]::NewGuid().ToString(),
        [ValidateSet('icon', 'buttons')]
        [string]$Variant = 'icon',
        [Switch]$IncludeSystem,
        [ValidateSet('small', 'medium', 'large')]
        [string]$Size = 'medium',
        [ValidateSet('inherit', 'default', 'primary', 'secondary', 'error', 'info', 'success', 'warning')]
        [string]$Color = 'inherit',
        [object]$Sx
    )

    $Props = @{
        variant       = $Variant.ToLowerInvariant()
        includeSystem = $IncludeSystem.IsPresent
        size          = $Size.ToLowerInvariant()
        color         = $Color.ToLowerInvariant()
    }

    if ($null -ne $Sx) {
        $Props['sx'] = ConvertTo-MUIValue -InputObject $Sx
    }

    New-MUIDescriptor -Component 'PsuColorSchemeToggle' -Id $Id -Props $Props
}
