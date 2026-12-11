function Set-MUIComponent {
    <#
    .SYNOPSIS
    Updates the props or the content of a component that is on the page.

    .DESCRIPTION
    Set-MUIComponent merges new props into a component that the browser has rendered, found by its -Id. Only the props you pass change; every other prop keeps its value. Use -Content to replace the children of the component.

    Pass $null as a value to remove a prop and return to its default. A script block becomes a server event handler when the prop name starts with 'on', and is rendered as content otherwise. A string passed to anchorEl or container is the Id of the component to anchor to.

    Call it from an event handler or a New-MUIDynamic script block. Use -Broadcast to update the component for every user connected to the app.

    .PARAMETER Id
    The Id of the component to update.

    .PARAMETER Properties
    The props to set, for example @{ disabled = $true; color = 'error' }. Names are matched to the Material UI prop names without regard to case, so Disabled sets the disabled prop.

    .PARAMETER Content
    The new children of the component: a string, a component created by a New-MUI* cmdlet, a script block that outputs components, or an array of these. Pass an empty array to remove all children.

    .PARAMETER Broadcast
    Updates the component in the browser of every user connected to the app, not only the current one.

    .EXAMPLE
    PS > New-MUIButton -Id 'saveButton' -Content 'Save' -Variant contained -OnClick {
    PS >     Set-MUIComponent -Id 'saveButton' -Properties @{ disabled = $true; color = 'success' } -Content 'Saved'
    PS > }

    Update props and content. Disables the button and changes its color and text after the first click.

    .EXAMPLE
    PS > New-MUIButton -Content 'Open dialog' -OnClick { Set-MUIComponent -Id 'helpDialog' -Properties @{ open = $true } }
    PS > New-MUIDialog -Id 'helpDialog' -OnClose { Set-MUIComponent -Id 'helpDialog' -Properties @{ open = $false } } -Content {
    PS >     New-MUIDialogTitle -Content 'Help'
    PS >     New-MUIDialogContent -Content 'Dialogs open and close with their open prop.'
    PS > }

    Open a declared dialog. Sets the open prop of a dialog that is part of the page layout.

    .EXAMPLE
    PS > New-MUIChip -Id 'statusChip' -Label 'Idle'
    PS > New-MUIButton -Content 'Notify everyone' -OnClick {
    PS >     Set-MUIComponent -Id 'statusChip' -Properties @{ label = "Updated at $(Get-Date -Format T)"; color = 'primary' } -Broadcast
    PS > }

    Broadcast. Updates the chip for every user who has the page open.

    .EXAMPLE
    PS > New-MUIButton -Id 'eventButton' -Content 'First handler' -OnClick {
    PS >     Set-MUIComponent -Id 'eventButton' -Properties @{
    PS >         onClick = { Show-MUISnackbar -Message 'The second handler ran.' }
    PS >     } -Content 'Second handler'
    PS > }

    Replace an event handler. Script blocks passed to props that start with 'on' become new server event handlers.

    .OUTPUTS
    None.

    .LINK
    Get-MUIComponent

    .LINK
    Sync-MUIComponent
    #>
    [CmdletBinding()]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$Id,
        [Parameter(Position = 1)]
        [Alias('Props')]
        [hashtable]$Properties = @{},
        [object]$Content,
        [Switch]$Broadcast
    )

    $State = @{}
    foreach ($Key in @($Properties.Keys)) {
        $PropName = Resolve-MUIPropName -Name ([string]$Key)
        $State[(ConvertTo-MUIKey $PropName)] = ConvertTo-MUIStateValue -Id $Id -PropName $PropName -Value $Properties[$Key] -Cmdlet $PSCmdlet
    }

    $Data = @{
        componentId = $Id
        state       = $State
        hasContent  = $PSBoundParameters.ContainsKey('Content')
    }

    if ($Data.hasContent) {
        $Data['content'] = ConvertTo-MUIContent -InputObject $Content
    }

    Send-MUIMessage -Method 'setState' -Data $Data -Broadcast:$Broadcast
}

function Get-MUIComponent {
    <#
    .SYNOPSIS
    Returns the current props and state of a component from the browser.

    .DESCRIPTION
    Get-MUIComponent asks the browser of the current connection for the props of a component, including the values that the user changed, such as the value of a text field, the checked state of a switch or the selected tab. The result is a hashtable keyed by the JavaScript (camelCase) prop names, plus id and component.

    Call it from an event handler or a New-MUIDynamic script block. It returns $null when the component is not on the page.

    .PARAMETER Id
    The Id of the component to read.

    .PARAMETER Property
    The name of a single prop to return, for example 'value' or 'checked'. Without it, all props are returned.

    .EXAMPLE
    PS > New-MUITextField -Id 'nameField' -Label 'Name'
    PS > New-MUIButton -Content 'Greet' -OnClick {
    PS >     $Name = Get-MUIComponent -Id 'nameField' -Property 'value'
    PS >     Show-MUISnackbar -Message "Hello, $Name!"
    PS > }

    Read a value. Reads the text that the user typed into a text field.

    .EXAMPLE
    PS > New-MUISwitch -Id 'notifySwitch'
    PS > New-MUIButton -Content 'Show state' -OnClick {
    PS >     $State = Get-MUIComponent -Id 'notifySwitch'
    PS >     Show-MUISnackbar -Message ($State | ConvertTo-Json -Compress)
    PS > }

    Read all props. Returns every prop and state value of the switch as a hashtable.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    Set-MUIComponent
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$Id,
        [Parameter(Position = 1)]
        [string]$Property
    )

    $RequestId = [Guid]::NewGuid().ToString()
    $Result = Invoke-MUIMessageWithResult -Method 'requestState' -Data @{
        requestId   = $RequestId
        componentId = $Id
    }

    if (([string]::IsNullOrEmpty($Result) -or $Result -eq 'null') -and (Get-Variable -Name 'stateRequestService' -ErrorAction Ignore)) {
        $Result = $stateRequestService.Get($RequestId)
    }

    $State = ConvertFrom-MUIJson -Json $Result
    if ($null -eq $State) {
        return $null
    }

    if ($PSBoundParameters.ContainsKey('Property')) {
        return $State[$Property]
    }

    $State
}

function Add-MUIComponent {
    <#
    .SYNOPSIS
    Appends components to the children of a component on the page.

    .DESCRIPTION
    Add-MUIComponent adds new children after the existing children of the component with the Id -ParentId. Use it to grow a list, a log or a grid without re-rendering it. Event handlers of the added components keep working after the handler that added them runs again.

    Call it from an event handler or a New-MUIDynamic script block.

    .PARAMETER ParentId
    The Id of the component to add children to.

    .PARAMETER Content
    The components to add: a string, a component created by a New-MUI* cmdlet, a script block that outputs components, or an array of these.

    .PARAMETER Broadcast
    Adds the children in the browser of every user connected to the app, not only the current one.

    .EXAMPLE
    PS > New-MUIStack -Id 'messageList' -Spacing 1
    PS > New-MUIButton -Content 'Add message' -OnClick {
    PS >     Add-MUIComponent -ParentId 'messageList' -Content {
    PS >         New-MUIAlert -Severity info -Content "Added at $(Get-Date -Format T)"
    PS >     }
    PS > }

    Append children. Adds an alert to a stack on every click.

    .OUTPUTS
    None.

    .LINK
    Clear-MUIComponent

    .LINK
    Remove-MUIComponent
    #>
    [CmdletBinding()]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$ParentId,
        [Parameter(Mandatory, Position = 1)]
        [object]$Content,
        [Switch]$Broadcast
    )

    Set-Variable -Name 'PSUIgnoreParent' -Value $true -Scope Global
    try {
        $Elements = ConvertTo-MUIContent -InputObject $Content
    }
    finally {
        Set-Variable -Name 'PSUIgnoreParent' -Value $false -Scope Global
    }

    Send-MUIMessage -Method 'addElement' -Data @{
        componentId = $ParentId
        elements    = $Elements
    } -Broadcast:$Broadcast
}

function Clear-MUIComponent {
    <#
    .SYNOPSIS
    Removes all children of a component on the page.

    .DESCRIPTION
    Clear-MUIComponent removes the children of the component with the given Id and keeps the component itself. Call it from an event handler or a New-MUIDynamic script block.

    .PARAMETER Id
    The Id of the component to clear.

    .PARAMETER Broadcast
    Clears the component in the browser of every user connected to the app, not only the current one.

    .EXAMPLE
    PS > New-MUIStack -Id 'logList' -Content { New-MUITypography -Content 'First entry' }
    PS > New-MUIButton -Content 'Clear' -OnClick { Clear-MUIComponent -Id 'logList' }

    Clear children. Empties a stack.

    .OUTPUTS
    None.

    .LINK
    Add-MUIComponent
    #>
    [CmdletBinding()]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$Id,
        [Switch]$Broadcast
    )

    Send-MUIMessage -Method 'clearElement' -Data $Id -Broadcast:$Broadcast
}

function Remove-MUIComponent {
    <#
    .SYNOPSIS
    Removes a component from the page.

    .DESCRIPTION
    Remove-MUIComponent removes the component with the given Id, and its children, from the page. Call it from an event handler or a New-MUIDynamic script block.

    .PARAMETER Id
    The Id of the component to remove.

    .PARAMETER Broadcast
    Removes the component in the browser of every user connected to the app, not only the current one.

    .EXAMPLE
    PS > New-MUIAlert -Id 'welcomeAlert' -Severity success -Content 'Welcome! Close this message when you are done.' -OnClose {
    PS >     Remove-MUIComponent -Id 'welcomeAlert'
    PS > }

    Remove a component. Removes an alert when the user closes it.

    .OUTPUTS
    None.

    .LINK
    Add-MUIComponent
    #>
    [CmdletBinding()]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$Id,
        [Switch]$Broadcast
    )

    Send-MUIMessage -Method 'removeElement' -Data @{ componentId = $Id } -Broadcast:$Broadcast
}

function Sync-MUIComponent {
    <#
    .SYNOPSIS
    Runs the script block of a dynamic region again and renders the new output.

    .DESCRIPTION
    Sync-MUIComponent refreshes New-MUIDynamic regions and other components that load their content from the server, such as New-MUIApp navigation. The browser requests the content again, so the script block runs with the current data.

    Use -Wait to return only when the browser has rendered the new content.

    .PARAMETER Id
    The Ids of the components to refresh.

    .PARAMETER Broadcast
    Refreshes the components in the browser of every user connected to the app, not only the current one.

    .PARAMETER ArgumentList
    Values passed to the script block of the dynamic region as $ArgumentList. They replace the values that New-MUIDynamic -ArgumentList set; when this parameter is not set, the script block runs with no arguments.

    .PARAMETER Wait
    Waits until the browser has rendered the new content, or until -Timeout expires.

    .PARAMETER Timeout
    The longest time to wait, in milliseconds, when -Wait is set. Default: 5000.

    .EXAMPLE
    PS > New-MUIDynamic -Id 'clock' -Content { New-MUITypography -Variant h5 -Content (Get-Date -Format T) }
    PS > New-MUIButton -Content 'Refresh' -OnClick { Sync-MUIComponent -Id 'clock' }

    Refresh a dynamic region. Runs the script block of the region again.

    .EXAMPLE
    PS > New-MUIDynamic -Id 'greeting' -ArgumentList 'World' -Content { New-MUITypography -Content "Hello, $($ArgumentList[0])!" }
    PS > New-MUIButton -Content 'Greet PowerShell' -OnClick { Sync-MUIComponent -Id 'greeting' -ArgumentList 'PowerShell' -Wait }

    Pass arguments. Replaces the arguments of the region and waits until it has rendered.

    .OUTPUTS
    None.

    .LINK
    New-MUIDynamic
    #>
    [CmdletBinding()]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0, ValueFromPipeline)]
        [string[]]$Id,
        [Switch]$Broadcast,
        [object[]]$ArgumentList,
        [Switch]$Wait,
        [int]$Timeout = 5000
    )

    begin {
        Assert-MUIApp
    }

    process {
        foreach ($ComponentId in $Id) {
            if ($Broadcast -or [string]::IsNullOrEmpty($ConnectionId)) {
                $DashboardHub.SyncElement($ComponentId, $ArgumentList, $Wait.IsPresent, $Timeout)
            }
            else {
                $DashboardHub.SyncElement($ComponentId, $ArgumentList, $Wait.IsPresent, $Timeout, $ConnectionId)
            }
        }
    }
}

function Select-MUIComponent {
    <#
    .SYNOPSIS
    Moves the keyboard focus to a component on the page.

    .DESCRIPTION
    Select-MUIComponent focuses the component with the given Id. For text fields and other inputs, the input element receives the focus. Use -ScrollToComponent to scroll the component into view.

    .PARAMETER Id
    The Id of the component to focus.

    .PARAMETER ScrollToComponent
    Scrolls the page so that the component is visible.

    .EXAMPLE
    PS > New-MUITextField -Id 'searchField' -Label 'Search'
    PS > New-MUIButton -Content 'Focus search' -OnClick { Select-MUIComponent -Id 'searchField' -ScrollToComponent }

    Focus an input. Moves the focus to a text field and scrolls to it.

    .OUTPUTS
    None.

    .LINK
    Set-MUIComponent
    #>
    [CmdletBinding()]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$Id,
        [Switch]$ScrollToComponent
    )

    Send-MUIMessage -Method 'select' -Data @{
        componentId       = $Id
        scrollToComponent = $ScrollToComponent.IsPresent
    }
}
