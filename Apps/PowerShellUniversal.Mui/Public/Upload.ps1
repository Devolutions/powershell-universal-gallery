function New-MUIUpload {
    <#
    .SYNOPSIS
    Creates a button that uploads files to the server.

    .DESCRIPTION
    New-MUIUpload shows a button that opens the file picker. The selected files are uploaded in chunks, so large files are supported, and a progress bar shows the progress.

    When the upload completes, -OnUpload runs. $EventData describes the file: Name, FileName (the path of the uploaded file on the server), ContentType and TimeStamp. With -Multiple, $EventData is an array of these objects.

    Inside New-MUIForm, the uploaded file is also passed to -OnSubmit under the Id of the upload.

    .PARAMETER Id
    The Id of the upload. A random Id is generated when it is not set.

    .PARAMETER Text
    The text of the button. Default: Upload.

    .PARAMETER Accept
    The types of files the picker shows, as for the accept attribute of an HTML file input, for example .csv,.txt or image/*. Default: all files.

    .PARAMETER Multiple
    Allows selecting several files.

    .PARAMETER OnUpload
    The script block that runs when the upload completes. $EventData describes the uploaded file.

    .PARAMETER OnUploadProgress
    The script block that runs as the upload progresses. $EventData contains fileName, fileIndex, fileCount, fileProgress, totalProgress, bytesUploaded and totalBytes.

    .PARAMETER Variant
    The variant of the button: text, outlined or contained. Default: contained.

    .PARAMETER Color
    The color of the button: inherit, primary, secondary, success, error, info or warning. Default: primary.

    .PARAMETER Size
    The size of the button: small, medium or large. Default: medium.

    .PARAMETER Icon
    The icon of the button: the name of a Material icon or a component such as New-MUIIcon. Default: CloudUpload.

    .PARAMETER IconPosition
    Where the icon is shown: start or end. Default: start.

    .PARAMETER HideUploadedFileName
    Hides the name of the uploaded file shown next to the button.

    .PARAMETER Disabled
    Disables the button.

    .PARAMETER FullWidth
    Makes the button as wide as its container.

    .PARAMETER Sx
    Styles applied to the button, as for the sx prop of Material UI components.

    .EXAMPLE
    PS > New-MUIUpload -Text 'Upload a file' -OnUpload {
    PS >     Show-MUISnackbar -Message "Uploaded $($EventData.Name) ($((Get-Item $EventData.FileName).Length) bytes)"
    PS > }

    Simple upload. Shows the name and size of the uploaded file.

    .EXAMPLE
    PS > New-MUIUpload -Text 'Upload images' -Accept 'image/*' -Multiple -Variant outlined -Icon Image -OnUpload {
    PS >     Show-MUISnackbar -Message "Uploaded $(@($EventData).Count) images" -Severity success
    PS > }

    Several images. Accepts only images and allows selecting several.

    .EXAMPLE
    PS > New-MUIForm -Content {
    PS >     New-MUITextField -Id 'description' -Label 'Description'
    PS >     New-MUIUpload -Id 'attachment' -Text 'Attach'
    PS > } -OnSubmit {
    PS >     Show-MUISnackbar -Message "$($EventData.description): $($EventData.attachment.Name)"
    PS > }

    In a form. The uploaded file is passed to the form under the Id of the upload.

    .OUTPUTS
    System.Collections.Hashtable

    .LINK
    New-MUIForm
    #>
    [CmdletBinding()]
    [OutputType([hashtable])]
    param(
        [string]$Id = [Guid]::NewGuid().ToString(),
        [Parameter(Position = 0)]
        [string]$Text = 'Upload',
        [string]$Accept,
        [Switch]$Multiple,
        [Endpoint]$OnUpload,
        [Endpoint]$OnUploadProgress,
        [ValidateSet('text', 'outlined', 'contained')]
        [string]$Variant = 'contained',
        [ValidateSet('inherit', 'primary', 'secondary', 'success', 'error', 'info', 'warning')]
        [string]$Color = 'primary',
        [ValidateSet('small', 'medium', 'large')]
        [string]$Size = 'medium',
        [object]$Icon = 'CloudUpload',
        [ValidateSet('start', 'end')]
        [string]$IconPosition = 'start',
        [Switch]$HideUploadedFileName,
        [Switch]$Disabled,
        [Switch]$FullWidth,
        [hashtable]$Sx
    )

    $Props = @{
        text         = $Text
        variant      = $Variant.ToLowerInvariant()
        color        = $Color.ToLowerInvariant()
        size         = $Size.ToLowerInvariant()
        iconPosition = $IconPosition.ToLowerInvariant()
    }

    if ($Accept) { $Props['accept'] = $Accept }
    if ($Multiple) { $Props['multiple'] = $true }
    if ($HideUploadedFileName) { $Props['hideUploadedFileName'] = $true }
    if ($Disabled) { $Props['disabled'] = $true }
    if ($FullWidth) { $Props['fullWidth'] = $true }
    if ($Sx) { $Props['sx'] = ConvertTo-MUIValue -InputObject $Sx }

    if ($null -ne $Icon) {
        $Props['icon'] = if ($Icon -is [string]) { New-MUIIcon -Icon $Icon } else { ConvertTo-MUIContent -InputObject $Icon -Unwrap }
    }

    if ($OnUpload) {
        $Props['onUpload'] = Register-MUIEndpoint -Endpoint $OnUpload -Id $Id -Cmdlet $PSCmdlet
    }

    if ($OnUploadProgress) {
        $Props['onUploadProgress'] = Register-MUIEndpoint -Endpoint $OnUploadProgress -Id ($Id + 'progress') -Cmdlet $PSCmdlet
    }

    New-MUIDescriptor -Component 'PsuUpload' -Id $Id -Props $Props
}
