function Invoke-MUIRedirect {
    <#
    .SYNOPSIS
    Sends the browser of the current user to another URL.

    .DESCRIPTION
    Invoke-MUIRedirect navigates to a page of the app or to an external URL. A URL that starts with '/' is a page of the app and opens without reloading it. Use -Native for a full browser navigation and -OpenInNewWindow to open a new tab.

    .PARAMETER Url
    The URL to open. Use a path such as '/settings' for a page of the app.

    .PARAMETER OpenInNewWindow
    Opens the URL in a new browser tab.

    .PARAMETER Native
    Navigates with a full page load instead of the app router. Use it for URLs outside the app.

    .EXAMPLE
    PS > New-MUIButton -Content 'Open settings' -OnClick { Invoke-MUIRedirect -Url '/settings' }

    App page. Opens another page of the app.

    .EXAMPLE
    PS > New-MUIButton -Content 'MUI docs' -OnClick { Invoke-MUIRedirect -Url 'https://mui.com/material-ui/' -OpenInNewWindow }

    New tab. Opens an external site in a new tab.

    .OUTPUTS
    None.

    .LINK
    Start-MUIDownload
    #>
    [CmdletBinding()]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$Url,
        [Switch]$OpenInNewWindow,
        [Switch]$Native
    )

    Send-MUIMessage -Method 'redirect' -Data @{
        url             = $Url
        openInNewWindow = $OpenInNewWindow.IsPresent
        native          = $Native.IsPresent -or $OpenInNewWindow.IsPresent
    }
}

function Set-MUIClipboard {
    <#
    .SYNOPSIS
    Copies text to the clipboard of the current user.

    .DESCRIPTION
    Set-MUIClipboard writes text to the browser clipboard. Browsers allow it only in response to a user action, so call it from an event handler such as -OnClick. Use -ToastOnSuccess and -ToastOnError to show the result in a snackbar.

    .PARAMETER Data
    The text to copy.

    .PARAMETER ToastOnSuccess
    Shows a snackbar when the text was copied.

    .PARAMETER ToastOnError
    Shows a snackbar when the browser refused to copy the text.

    .EXAMPLE
    PS > New-MUIButton -Content 'Copy token' -StartIcon (New-MUIIcon -Icon 'ContentCopy') -OnClick {
    PS >     Set-MUIClipboard -Data ([Guid]::NewGuid().ToString()) -ToastOnSuccess -ToastOnError
    PS > }

    Copy text. Copies a new token and reports the result.

    .OUTPUTS
    None.

    .LINK
    Show-MUISnackbar
    #>
    [CmdletBinding()]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$Data,
        [Switch]$ToastOnSuccess,
        [Switch]$ToastOnError
    )

    Send-MUIMessage -Method 'clipboard' -Data @{
        data           = $Data
        toastOnSuccess = $ToastOnSuccess.IsPresent
        toastOnError   = $ToastOnError.IsPresent
    }
}

function Invoke-MUIJavaScript {
    <#
    .SYNOPSIS
    Runs JavaScript in the browser of the current user and returns its result.

    .DESCRIPTION
    Invoke-MUIJavaScript evaluates JavaScript in the browser. The value of the last expression is converted to JSON and returned to PowerShell; a Promise is awaited first. Use -IgnoreResult to run the script without waiting for it.

    The script runs with the permissions of the page, so never build it from user input.

    .PARAMETER JavaScript
    The JavaScript to run.

    .PARAMETER IgnoreResult
    Runs the script without waiting for its result.

    .EXAMPLE
    PS > New-MUIButton -Content 'Window size' -OnClick {
    PS >     $Size = Invoke-MUIJavaScript -JavaScript '({ width: window.innerWidth, height: window.innerHeight })'
    PS >     Show-MUISnackbar -Message "The window is $($Size.width) x $($Size.height) pixels."
    PS > }

    Return a value. Reads the size of the browser window.

    .EXAMPLE
    PS > New-MUIButton -Content 'Log' -OnClick { Invoke-MUIJavaScript -JavaScript 'console.log("Hello from PowerShell")' -IgnoreResult }

    Fire and forget. Writes to the browser console.

    .OUTPUTS
    System.Object

    .LINK
    New-MUIFunction
    #>
    [CmdletBinding()]
    [OutputType([object])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$JavaScript,
        [Switch]$IgnoreResult
    )

    if ($IgnoreResult) {
        Send-MUIMessage -Method 'invokejavascript' -Data $JavaScript
        return
    }

    $Result = Invoke-MUIMessageWithResult -Method 'invokejavascriptreturn' -Data $JavaScript
    if (-not [string]::IsNullOrEmpty($Result)) {
        $Result | ConvertFrom-Json
    }
}

function Start-MUIDownload {
    <#
    .SYNOPSIS
    Downloads a file to the browser of the current user.

    .DESCRIPTION
    Start-MUIDownload sends a file to the browser, which saves it with -FileName. The file can come from a path on the server, a string, a byte array, a stream or a URL that the server downloads first. Content other than -Path is written to a private temporary file that is deleted after the download.

    .PARAMETER FileName
    The name of the file that the browser saves. Default: text.txt.

    .PARAMETER StringData
    Text to download. It is saved as UTF-8.

    .PARAMETER Path
    The path of a file on the server to download.

    .PARAMETER Bytes
    The bytes to download.

    .PARAMETER Stream
    A stream to download. It is read to the end and closed.

    .PARAMETER Url
    A URL that the server downloads and then sends to the browser.

    .PARAMETER ContentType
    The MIME type of the file. Default: text/plain.

    .EXAMPLE
    PS > New-MUIButton -Content 'Export processes' -OnClick {
    PS >     $Csv = Get-Process | Select-Object -First 10 Name, Id, CPU | ConvertTo-Csv | Out-String
    PS >     Start-MUIDownload -FileName 'processes.csv' -StringData $Csv -ContentType 'text/csv'
    PS > }

    Download text. Exports data as a CSV file.

    .EXAMPLE
    PS > New-MUIButton -Content 'Download log' -OnClick { Start-MUIDownload -Path 'C:\Logs\app.log' -FileName 'app.log' }

    Download a file. Sends a file from the server.

    .OUTPUTS
    None.

    .LINK
    Invoke-MUIRedirect
    #>
    [CmdletBinding(DefaultParameterSetName = 'Path')]
    [OutputType([void])]
    param(
        [string]$FileName = 'text.txt',
        [Parameter(Mandatory, ParameterSetName = 'String')]
        [string]$StringData,
        [Parameter(Mandatory, ParameterSetName = 'Path')]
        [string]$Path,
        [Parameter(Mandatory, ParameterSetName = 'Bytes')]
        [byte[]]$Bytes,
        [Parameter(Mandatory, ParameterSetName = 'Stream')]
        [System.IO.Stream]$Stream,
        [Parameter(Mandatory, ParameterSetName = 'Url')]
        [string]$Url,
        [string]$ContentType = 'text/plain'
    )

    Assert-MUIApp

    $DeleteAfterDownload = $false
    if ($PSCmdlet.ParameterSetName -ne 'Path') {
        $Spool = [UniversalAutomation.Host.DashboardDownloadSpool]
        $Path = Join-Path ($Spool::GetDirectory($DownloadSpoolId, $DashboardId)) ([Guid]::NewGuid().ToString('N'))
        $DeleteAfterDownload = $true

        try {
            switch ($PSCmdlet.ParameterSetName) {
                'Url' {
                    $Spool::CreateFile($Path).Dispose()
                    Invoke-WebRequest -Uri $Url -OutFile $Path
                    $Spool::EnsurePrivateFile($Path)
                }
                'String' {
                    $Destination = $Spool::CreateFile($Path)
                    try {
                        $Writer = [System.IO.StreamWriter]::new($Destination, [System.Text.UTF8Encoding]::new($false), 1024, $true)
                        try {
                            $Writer.Write($StringData)
                        }
                        finally {
                            $Writer.Dispose()
                        }
                    }
                    finally {
                        $Destination.Dispose()
                    }
                }
                'Bytes' {
                    $Destination = $Spool::CreateFile($Path)
                    try {
                        $Destination.Write($Bytes, 0, $Bytes.Length)
                    }
                    finally {
                        $Destination.Dispose()
                    }
                }
                'Stream' {
                    try {
                        $Destination = $Spool::CreateFile($Path)
                        try {
                            $Stream.CopyTo($Destination)
                        }
                        finally {
                            $Destination.Dispose()
                        }
                    }
                    finally {
                        $Stream.Dispose()
                    }
                }
            }
        }
        catch {
            Remove-Item -LiteralPath $Path -Force -ErrorAction SilentlyContinue
            throw
        }
    }

    $DownloadId = $Session.AddDownload($FileName, $Path, $ContentType, $DeleteAfterDownload)

    Send-MUIMessage -Method 'download' -Data @{
        id       = $DownloadId
        fileName = $FileName
    }
}

function Get-MUILocalStorage {
    <#
    .SYNOPSIS
    Reads a value that Set-MUILocalStorage stored in the browser.

    .DESCRIPTION
    Get-MUILocalStorage reads an item from the local storage of the browser of the current user and returns the PowerShell object that Set-MUILocalStorage stored. It returns $null when the item does not exist.

    .PARAMETER Name
    The name of the item.

    .EXAMPLE
    PS > New-MUIButton -Content 'Load preferences' -OnClick {
    PS >     $Preferences = Get-MUILocalStorage -Name 'preferences'
    PS >     Show-MUISnackbar -Message "Page size: $($Preferences.PageSize)"
    PS > }

    Read a value. Restores a hashtable that was stored earlier.

    .OUTPUTS
    System.Object

    .LINK
    Set-MUILocalStorage
    #>
    [CmdletBinding()]
    [OutputType([object])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$Name
    )

    $Result = Invoke-MUIMessageWithResult -Method 'getLocalStorage' -Data @{ name = $Name }
    if ([string]::IsNullOrEmpty($Result)) {
        return $null
    }

    try {
        [System.Management.Automation.PSSerializer]::Deserialize($Result)
    }
    catch {
        throw "Failed to read the local storage item '$Name'. Only items stored with Set-MUILocalStorage can be read."
    }
}

function Set-MUILocalStorage {
    <#
    .SYNOPSIS
    Stores a PowerShell object in the local storage of the browser.

    .DESCRIPTION
    Set-MUILocalStorage serializes a value with PSSerializer and stores it in the local storage of the browser of the current user. The value remains after the browser closes and is read with Get-MUILocalStorage. Local storage is readable by any script on the page, so never store secrets.

    .PARAMETER Name
    The name of the item.

    .PARAMETER Value
    The value to store. Pass $null to store an empty value.

    .EXAMPLE
    PS > New-MUIButton -Content 'Save preferences' -OnClick {
    PS >     Set-MUILocalStorage -Name 'preferences' -Value @{ PageSize = 25; Dense = $true }
    PS > }

    Store a value. Saves a hashtable in the browser.

    .OUTPUTS
    None.

    .LINK
    Get-MUILocalStorage
    #>
    [CmdletBinding()]
    [OutputType([void])]
    param(
        [Parameter(Mandatory, Position = 0)]
        [string]$Name,
        [Parameter(Mandatory, Position = 1)]
        [AllowNull()]
        [object]$Value
    )

    $null = Invoke-MUIMessageWithResult -Method 'setLocalStorage' -Data @{
        name  = $Name
        value = [System.Management.Automation.PSSerializer]::Serialize($Value)
    }
}

function Test-MUIConnected {
    <#
    .SYNOPSIS
    Tests whether the browser of the current user is still connected.

    .DESCRIPTION
    Test-MUIConnected returns $true while the browser tab that started the current script is connected to the app. Use it to stop long-running loops after the user closes the page.

    .EXAMPLE
    PS > New-MUITypography -Id 'counter' -Content 'Not started'
    PS > New-MUIButton -Content 'Count' -OnClick {
    PS >     $Count = 0
    PS >     while ((Test-MUIConnected) -and $Count -lt 10) {
    PS >         $Count++
    PS >         Set-MUIComponent -Id 'counter' -Content "Count: $Count"
    PS >         Start-Sleep -Seconds 1
    PS >     }
    PS > }

    Stop when disconnected. Updates a counter until the user leaves the page.

    .OUTPUTS
    System.Boolean
    #>
    [CmdletBinding()]
    [OutputType([bool])]
    param()

    if ([string]::IsNullOrEmpty($ConnectionId) -or $null -eq $DashboardHub) {
        return $false
    }

    # The hub throws when the connection no longer exists, so a failed round trip means the page is gone.
    try {
        $DashboardHub.SendWebSocketMessageWithResult($ConnectionId, 'ping', 'ping') -eq 'pong'
    }
    catch {
        $false
    }
}
