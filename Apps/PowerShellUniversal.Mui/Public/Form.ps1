function New-MUIForm {
    <#
    .SYNOPSIS
    Creates a form that sends the values of its inputs to a script block on the server.

    .DESCRIPTION
    New-MUIForm collects the values of the inputs it contains, such as New-MUITextField, New-MUISwitch, New-MUISelect and New-MUIUpload, and passes them to -OnSubmit when the user submits the form. Each input must have an -Id; its value is available in $EventData under that Id.

    -OnValidate runs each time a value changes. Return New-MUIValidationResult to enable or disable the submit button and show a message.

    When -OnSubmit outputs components, they replace the form, for example to show a confirmation. When it outputs nothing, the form stays as it is.

    .PARAMETER Id
    The Id of the form, used by Test-MUIForm and Invoke-MUIForm. A random Id is generated when it is not set.

    .PARAMETER Content
    The inputs and other components of the form.

    .PARAMETER OnSubmit
    The script block that runs when the form is submitted. $EventData contains the values of the inputs, by Id.

    .PARAMETER OnValidate
    The script block that validates the values of the inputs each time one changes. $EventData contains the values, by Id. Return New-MUIValidationResult.

    .PARAMETER OnCancel
    The script block that runs when the user clicks the cancel button. The cancel button is shown only when this parameter is set.

    .PARAMETER OnProcessing
    The components shown instead of the form while -OnSubmit runs.

    .PARAMETER SubmitText
    The text of the submit button. Default: Submit.

    .PARAMETER CancelText
    The text of the cancel button. Default: Cancel.

    .PARAMETER ButtonVariant
    The variant of the submit and cancel buttons: text, outlined or contained. Default: contained.

    .PARAMETER DisableSubmitOnEnter
    Prevents pressing Enter in a text field from submitting the form.

    .PARAMETER ResetOnSubmit
    Clears the inputs after -OnSubmit completes without output.

    .PARAMETER HideSubmit
    Hides the submit button. Submit the form with Invoke-MUIForm instead.

    .EXAMPLE
    PS > New-MUIForm -Content {
    PS >     New-MUITextField -Id 'name' -Label 'Name'
    PS >     New-MUISwitch -Id 'subscribe'
    PS > } -OnSubmit {
    PS >     Show-MUISnackbar -Message "Hello, $($EventData.name). Subscribed: $($EventData.subscribe)"
    PS > }

    Simple form. Shows the submitted values in a snackbar.

    .EXAMPLE
    PS > New-MUIForm -Content {
    PS >     New-MUITextField -Id 'email' -Label 'Email' -Type email
    PS > } -OnValidate {
    PS >     if ($EventData.email -notmatch '^[^@\s]+@[^@\s]+$') {
    PS >         New-MUIValidationResult -ValidationError 'Enter a valid email address.'
    PS >     }
    PS >     else {
    PS >         New-MUIValidationResult -Valid
    PS >     }
    PS > } -OnSubmit {
    PS >     New-MUIAlert -Severity success -Content "Registered $($EventData.email)"
    PS > }

    Validation. Enables the submit button only for a valid email address and replaces the form with a confirmation.

    .EXAMPLE
    PS > New-MUIForm -SubmitText 'Save' -OnCancel { Hide-MUIDialog } -Content {
    PS >     New-MUITextField -Id 'title' -Label 'Title' -FullWidth
    PS > } -OnSubmit {
    PS >     Show-MUISnackbar -Message 'Saved' -Severity success
    PS >     Hide-MUIDialog
    PS > }

    Cancel button. Shows Save and Cancel buttons, for example in a dialog.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    New-MUIValidationResult

    .LINK
    Test-MUIForm

    .LINK
    Invoke-MUIForm
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param(
        [string]$Id = [Guid]::NewGuid().ToString(),
        [Parameter(Mandatory, Position = 0)]
        [Alias('Children')]
        [object]$Content,
        [Parameter(Mandatory, Position = 1)]
        [Endpoint]$OnSubmit,
        [Endpoint]$OnValidate,
        [Endpoint]$OnCancel,
        [object]$OnProcessing,
        [string]$SubmitText = 'Submit',
        [string]$CancelText = 'Cancel',
        [ValidateSet('text', 'outlined', 'contained')]
        [string]$ButtonVariant = 'contained',
        [Switch]$DisableSubmitOnEnter,
        [Switch]$ResetOnSubmit,
        [Switch]$HideSubmit
    )

    $Props = @{
        onSubmit      = Register-MUIEndpoint -Endpoint $OnSubmit -Id $Id -Cmdlet $PSCmdlet
        submitText    = $SubmitText
        cancelText    = $CancelText
        buttonVariant = $ButtonVariant.ToLowerInvariant()
    }

    if ($OnValidate) {
        $Props['onValidate'] = Register-MUIEndpoint -Endpoint $OnValidate -Id ($Id + 'validate') -Cmdlet $PSCmdlet
    }

    if ($OnCancel) {
        $Props['onCancel'] = Register-MUIEndpoint -Endpoint $OnCancel -Id ($Id + 'cancel') -Cmdlet $PSCmdlet
    }

    $Processing = ConvertTo-MUIContent -InputObject $OnProcessing -Unwrap
    if ($null -ne $Processing) {
        $Props['loadingComponent'] = $Processing
    }

    if ($DisableSubmitOnEnter) { $Props['disableSubmitOnEnter'] = $true }
    if ($ResetOnSubmit) { $Props['resetOnSubmit'] = $true }
    if ($HideSubmit) { $Props['hideSubmit'] = $true }

    New-MUIDescriptor -Component 'PsuForm' -Id $Id -Props $Props -Content $Content
}

function New-MUIValidationResult {
    <#
    .SYNOPSIS
    Creates the result of the validation of a form.

    .DESCRIPTION
    Return New-MUIValidationResult from the -OnValidate script block of New-MUIForm. A valid result enables the submit button; an invalid result disables it and shows -ValidationError below the inputs.

    .PARAMETER Valid
    Marks the values as valid.

    .PARAMETER ValidationError
    The message shown when the values are not valid. Default: The form is not valid.

    .EXAMPLE
    PS > New-MUIForm -Content {
    PS >     New-MUITextField -Id 'age' -Label 'Age' -Type number
    PS > } -OnValidate {
    PS >     if ([int]$EventData.age -ge 18) { New-MUIValidationResult -Valid }
    PS >     else { New-MUIValidationResult -ValidationError 'You must be 18 or older.' }
    PS > } -OnSubmit {
    PS >     Show-MUISnackbar -Message 'Welcome!'
    PS > }

    Age check. Accepts the form only for an age of 18 or more.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    New-MUIForm
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param(
        [Switch]$Valid,
        [string]$ValidationError = 'The form is not valid.'
    )

    @{
        valid           = $Valid.IsPresent
        validationError = $ValidationError
    }
}

function Test-MUIForm {
    <#
    .SYNOPSIS
    Runs the validation of a form.

    .DESCRIPTION
    Test-MUIForm runs the -OnValidate script block of the form with its current values and updates the submit button and the validation message.

    .PARAMETER Id
    The Id of the form.

    .EXAMPLE
    PS > New-MUIForm -Id 'signup' -Content { New-MUITextField -Id 'signupName' -Label 'Name' } -OnValidate {
    PS >     if ($EventData.signupName) { New-MUIValidationResult -Valid } else { New-MUIValidationResult -ValidationError 'Name is required.' }
    PS > } -OnSubmit { Show-MUISnackbar -Message 'Submitted' }
    PS > New-MUIButton -Content 'Check' -OnClick { Test-MUIForm -Id 'signup' }

    Validate from outside. A button outside the form runs its validation.

    .OUTPUTS
    None.

    .LINK
    New-MUIForm
    #>
    [CmdletBinding()]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$Id
    )

    Send-MUIMessage -Method 'testForm' -Data @{ id = $Id }
}

function Invoke-MUIForm {
    <#
    .SYNOPSIS
    Submits a form.

    .DESCRIPTION
    Invoke-MUIForm submits the form as if the user had clicked its submit button. With -Validate, the form is submitted only when the last validation succeeded.

    .PARAMETER Id
    The Id of the form.

    .PARAMETER Validate
    Submits the form only when its values are valid.

    .EXAMPLE
    PS > New-MUIForm -Id 'quick' -HideSubmit -Content { New-MUITextField -Id 'note' -Label 'Note' } -OnSubmit {
    PS >     Show-MUISnackbar -Message "Saved: $($EventData.note)"
    PS > }
    PS > New-MUIButton -Variant contained -Content 'Save note' -OnClick { Invoke-MUIForm -Id 'quick' }

    Submit from outside. A button outside the form submits it.

    .OUTPUTS
    None.

    .LINK
    New-MUIForm
    #>
    [CmdletBinding()]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$Id,
        [Switch]$Validate
    )

    Send-MUIMessage -Method 'submitForm' -Data @{
        id       = $Id
        validate = $Validate.IsPresent
    }
}
