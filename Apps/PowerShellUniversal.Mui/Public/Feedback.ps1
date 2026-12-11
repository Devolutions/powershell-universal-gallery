function Show-MUISnackbar {
    <#
    .SYNOPSIS
    Shows a brief message at the edge of the screen.

    .DESCRIPTION
    Show-MUISnackbar shows a Material UI snackbar in the browser of the user who triggered the event. With -Severity, the message is shown as an alert with an icon and a color.

    The snackbar closes after -AutoHideDuration milliseconds, when the user closes it, or with Hide-MUISnackbar. Several snackbars are stacked.

    .PARAMETER Message
    The text of the message.

    .PARAMETER Id
    The Id of the snackbar, used by Hide-MUISnackbar. Showing a snackbar with the Id of an open snackbar replaces it. A random Id is generated when it is not set.

    .PARAMETER Title
    A title shown above the message. Requires -Severity.

    .PARAMETER Severity
    Shows the message as an alert of this severity: success, info, warning or error.

    .PARAMETER Variant
    The variant of the alert when -Severity is set: filled, outlined or standard. Default: filled.

    .PARAMETER AutoHideDuration
    The number of milliseconds before the snackbar closes. Default: 5000.

    .PARAMETER Persist
    Keeps the snackbar open until the user closes it or Hide-MUISnackbar runs.

    .PARAMETER AnchorVertical
    The edge of the screen where the snackbar is shown: top or bottom. Default: bottom.

    .PARAMETER AnchorHorizontal
    The position of the snackbar along the edge: left, center or right. Default: left.

    .PARAMETER Action
    Components shown next to the message, for example a button. Event handlers of these components run like any other.

    .PARAMETER HideCloseButton
    Hides the button that closes the snackbar.

    .PARAMETER Transition
    The animation used to show the snackbar: Grow, Fade or Slide. Default: Grow.

    .PARAMETER Broadcast
    Shows the snackbar in the browser of every user of the app, not only the current one.

    .EXAMPLE
    PS > New-MUIButton -Content 'Notify' -OnClick { Show-MUISnackbar -Message 'Hello, World!' }

    Simple message. Shows a message for five seconds.

    .EXAMPLE
    PS > New-MUIButton -Content 'Save' -OnClick {
    PS >     Show-MUISnackbar -Message 'Your changes were saved.' -Title 'Saved' -Severity success -AnchorVertical top -AnchorHorizontal center
    PS > }

    Severity. Shows a green alert with a title at the top of the screen.

    .EXAMPLE
    PS > New-MUIButton -Content 'Delete' -OnClick {
    PS >     Show-MUISnackbar -Id 'deleted' -Message 'Item deleted' -Persist -Action {
    PS >         New-MUIButton -Content 'Undo' -Color inherit -Size small -OnClick {
    PS >             Hide-MUISnackbar -Id 'deleted'
    PS >             Show-MUISnackbar -Message 'Restored' -Severity info
    PS >         }
    PS >     }
    PS > }

    Action. Shows an Undo button in the snackbar, which stays open until it is closed.

    .OUTPUTS
    None.

    .LINK
    Hide-MUISnackbar
    #>
    [CmdletBinding()]
    [Alias('Show-MUIToast')]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$Message,
        [string]$Id = [Guid]::NewGuid().ToString(),
        [string]$Title,
        [ValidateSet('success', 'info', 'warning', 'error')]
        [string]$Severity,
        [ValidateSet('filled', 'outlined', 'standard')]
        [string]$Variant = 'filled',
        [ValidateRange(0, [int]::MaxValue)]
        [int]$AutoHideDuration = 5000,
        [Switch]$Persist,
        [ValidateSet('top', 'bottom')]
        [string]$AnchorVertical = 'bottom',
        [ValidateSet('left', 'center', 'right')]
        [string]$AnchorHorizontal = 'left',
        [object]$Action,
        [Switch]$HideCloseButton,
        [ValidateSet('Grow', 'Fade', 'Slide')]
        [string]$Transition = 'Grow',
        [Switch]$Broadcast
    )

    $Data = @{
        id               = $Id
        message          = $Message
        variant          = $Variant.ToLowerInvariant()
        autoHideDuration = if ($Persist -or $AutoHideDuration -eq 0) { $null } else { $AutoHideDuration }
        anchorOrigin     = @{
            vertical   = $AnchorVertical.ToLowerInvariant()
            horizontal = $AnchorHorizontal.ToLowerInvariant()
        }
        closeButton      = -not $HideCloseButton.IsPresent
        transition       = $Transition
    }

    if ($Title) { $Data['title'] = $Title }
    if ($Severity) { $Data['severity'] = $Severity.ToLowerInvariant() }

    if ($null -ne $Action) {
        Set-Variable -Name 'PSUIgnoreParent' -Value $true -Scope Global
        try {
            $Data['action'] = ConvertTo-MUIContent -InputObject $Action
        }
        finally {
            Set-Variable -Name 'PSUIgnoreParent' -Value $false -Scope Global
        }
    }

    Send-MUIMessage -Method 'showSnackbar' -Data $Data -Broadcast:$Broadcast
}

function Hide-MUISnackbar {
    <#
    .SYNOPSIS
    Closes a snackbar.

    .DESCRIPTION
    Hide-MUISnackbar closes the snackbar with the given Id, or every open snackbar when -Id is not set.

    .PARAMETER Id
    The Id of the snackbar, as set with Show-MUISnackbar -Id.

    .EXAMPLE
    PS > New-MUIButton -Content 'Start' -OnClick {
    PS >     Show-MUISnackbar -Id 'working' -Message 'Working...' -Persist
    PS >     Start-Sleep -Seconds 3
    PS >     Hide-MUISnackbar -Id 'working'
    PS > }

    Progress message. Shows a message while a task runs and closes it when the task completes.

    .OUTPUTS
    None.

    .LINK
    Show-MUISnackbar
    #>
    [CmdletBinding()]
    [Alias('Hide-MUIToast')]
    [OutputType([void])]
    param(
        [Parameter(Position = 0)]
        [string]$Id
    )

    Send-MUIMessage -Method 'hideSnackbar' -Data @{ id = $Id }
}

function Show-MUIDialog {
    <#
    .SYNOPSIS
    Shows a dialog over the page.

    .DESCRIPTION
    Show-MUIDialog opens a Material UI dialog in the browser of the user who triggered the event. The dialog has an optional title, content and actions, such as buttons. Event handlers of components in the dialog run like any other.

    The dialog closes when the user clicks outside it or presses Escape, unless -Persistent is set, and when Hide-MUIDialog runs. Several dialogs can be open at once; the last one is shown on top.

    .PARAMETER Content
    The components shown in the body of the dialog.

    .PARAMETER Title
    The title of the dialog: a string or components.

    .PARAMETER Actions
    The components shown at the bottom of the dialog, usually buttons.

    .PARAMETER Id
    The Id of the dialog, used by Hide-MUIDialog. Showing a dialog with the Id of an open dialog replaces it. A random Id is generated when it is not set.

    .PARAMETER Persistent
    Prevents closing the dialog by clicking outside it or pressing Escape.

    .PARAMETER FullWidth
    Makes the dialog as wide as -MaxWidth allows.

    .PARAMETER FullScreen
    Shows the dialog over the whole screen.

    .PARAMETER MaxWidth
    The maximum width of the dialog: xs, sm, md, lg, xl or none. Default: sm.

    .PARAMETER Scroll
    What scrolls when the content is taller than the screen: paper (the content of the dialog) or body (the page). Default: paper.

    .PARAMETER Dividers
    Shows lines between the title, the content and the actions.

    .PARAMETER ShowCloseButton
    Shows a close button in the corner of the title.

    .PARAMETER OnClose
    The script block that runs when the user closes the dialog by clicking outside it, pressing Escape or using the close button.

    .PARAMETER Sx
    Styles applied to the paper of the dialog, as for the sx prop of Material UI components.

    .EXAMPLE
    PS > New-MUIButton -Content 'Open' -OnClick {
    PS >     Show-MUIDialog -Title 'Hello' -Content {
    PS >         New-MUITypography -Content 'This is a dialog.'
    PS >     } -Actions {
    PS >         New-MUIButton -Content 'Close' -OnClick { Hide-MUIDialog }
    PS >     }
    PS > }

    Simple dialog. Shows a title, text and a button that closes the dialog.

    .EXAMPLE
    PS > New-MUIButton -Content 'Edit profile' -OnClick {
    PS >     Show-MUIDialog -Title 'Profile' -FullWidth -MaxWidth md -Persistent -Content {
    PS >         New-MUIForm -Content {
    PS >             New-MUITextField -Id 'displayName' -Label 'Display name' -FullWidth
    PS >         } -OnSubmit {
    PS >             Hide-MUIDialog
    PS >             Show-MUISnackbar -Message "Saved $($EventData.displayName)" -Severity success
    PS >         } -OnCancel { Hide-MUIDialog }
    PS >     }
    PS > }

    Form in a dialog. The dialog closes when the form is submitted or canceled.

    .EXAMPLE
    PS > New-MUIButton -Content 'Show log' -OnClick {
    PS >     Show-MUIDialog -Title 'Log' -FullScreen -ShowCloseButton -Dividers -Content {
    PS >         Get-Content -Path $env:TEMP\*.log -Tail 50 -ErrorAction SilentlyContinue | ForEach-Object {
    PS >             New-MUITypography -Variant body2 -Content $_
    PS >         }
    PS >     }
    PS > }

    Full screen. Shows a log over the whole screen with a close button.

    .OUTPUTS
    None.

    .LINK
    Hide-MUIDialog

    .LINK
    Show-MUIConfirm
    #>
    [CmdletBinding()]
    [Alias('Show-MUIModal')]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [object]$Content,
        [object]$Title,
        [Alias('Footer')]
        [object]$Actions,
        [string]$Id = [Guid]::NewGuid().ToString(),
        [Switch]$Persistent,
        [Switch]$FullWidth,
        [Switch]$FullScreen,
        [ValidateSet('xs', 'sm', 'md', 'lg', 'xl', 'none')]
        [string]$MaxWidth = 'sm',
        [ValidateSet('paper', 'body')]
        [string]$Scroll = 'paper',
        [Switch]$Dividers,
        [Switch]$ShowCloseButton,
        [Endpoint]$OnClose,
        [hashtable]$Sx
    )

    $Data = @{
        id         = $Id
        persistent = $Persistent.IsPresent
        fullWidth  = $FullWidth.IsPresent
        fullScreen = $FullScreen.IsPresent
        maxWidth   = if ($MaxWidth -eq 'none') { $false } else { $MaxWidth }
        scroll     = $Scroll.ToLowerInvariant()
        dividers   = $Dividers.IsPresent
        closeButton = $ShowCloseButton.IsPresent
    }

    if ($Sx) { $Data['sx'] = ConvertTo-MUIValue -InputObject $Sx }

    # Event handlers in the dialog belong to the dialog, not to the event that opened it, so that
    # running that event again does not unregister them while the dialog is open.
    $DialogEndpoint = New-Object -TypeName 'UniversalDashboard.Models.Endpoint' -ArgumentList (, [scriptblock]::Create(''))
    $null = $DialogEndpoint.Register('UDModal', $PSCmdlet)

    $Render = {
        param($Value)
        if ($Value -is [scriptblock]) {
            ConvertTo-MUIContent -InputObject (& $Value $DialogEndpoint)
        }
        else {
            ConvertTo-MUIContent -InputObject $Value
        }
    }

    if ($null -ne $Title) {
        $Data['title'] = if ($Title -is [string]) { $Title } else { & $Render $Title }
    }

    $Data['content'] = & $Render $Content

    if ($null -ne $Actions) {
        $Data['actions'] = & $Render $Actions
    }

    if ($OnClose) {
        $Data['onClose'] = Register-MUIEndpoint -Endpoint $OnClose -Id ($Id + 'close') -Cmdlet $PSCmdlet
    }

    Send-MUIMessage -Method 'showDialog' -Data $Data
}

function Hide-MUIDialog {
    <#
    .SYNOPSIS
    Closes a dialog.

    .DESCRIPTION
    Hide-MUIDialog closes the dialog with the given Id. Without -Id, it closes the dialog on top; with -All, it closes every open dialog.

    .PARAMETER Id
    The Id of the dialog, as set with Show-MUIDialog -Id.

    .PARAMETER All
    Closes every open dialog.

    .EXAMPLE
    PS > New-MUIButton -Content 'Open' -OnClick {
    PS >     Show-MUIDialog -Content { New-MUITypography -Content 'Closing in two seconds.' }
    PS >     Start-Sleep -Seconds 2
    PS >     Hide-MUIDialog
    PS > }

    Close after a delay. Closes the dialog two seconds after it opens.

    .OUTPUTS
    None.

    .LINK
    Show-MUIDialog
    #>
    [CmdletBinding(DefaultParameterSetName = 'Top')]
    [Alias('Hide-MUIModal')]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0, ParameterSetName = 'Id')]
        [string]$Id,
        [Parameter(Mandatory, ParameterSetName = 'All')]
        [Switch]$All
    )

    Send-MUIMessage -Method 'hideDialog' -Data @{
        id  = $Id
        all = $All.IsPresent
    }
}

function Show-MUIConfirm {
    <#
    .SYNOPSIS
    Asks the user a question and waits for the answer.

    .DESCRIPTION
    Show-MUIConfirm shows a dialog with a question and a choice of answers, waits until the user answers, and returns $true when the user picks the first choice. It returns $false for any other choice or when the user closes the dialog.

    .PARAMETER Title
    The title of the dialog. Default: Confirm.

    .PARAMETER Question
    The question. Default: Do you want to continue?

    .PARAMETER Choices
    The answers offered to the user. The first one confirms. Default: Yes and No.

    .EXAMPLE
    PS > New-MUIButton -Content 'Delete everything' -Color error -OnClick {
    PS >     if (Show-MUIConfirm -Title 'Delete' -Question 'Delete every item?') {
    PS >         Show-MUISnackbar -Message 'Deleted' -Severity success
    PS >     }
    PS > }

    Confirmation. Deletes only when the user picks Yes.

    .OUTPUTS
    System.Boolean

    .LINK
    Show-MUIDialog
    #>
    [CmdletBinding()]
    [OutputType([bool])]
    param(
        [Parameter(Position = 0)]
        [string]$Title = 'Confirm',
        [Parameter(Position = 1)]
        [string]$Question = 'Do you want to continue?',
        [ValidateCount(1, 20)]
        [string[]]$Choices = @('Yes', 'No')
    )

    Assert-MUIApp

    $Descriptions = [System.Collections.ObjectModel.Collection[System.Management.Automation.Host.ChoiceDescription]]::new()
    foreach ($Choice in $Choices) {
        $Descriptions.Add([System.Management.Automation.Host.ChoiceDescription]::new($Choice))
    }

    $Host.UI.PromptForChoice($Title, $Question, $Descriptions, [Math]::Min(1, $Choices.Count - 1)) -eq 0
}
