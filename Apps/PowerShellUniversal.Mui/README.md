# PowerShellUniversal.Mui

A PowerShell Universal app framework built on [Material UI](https://mui.com/material-ui/) (MUI) 9 and React 19. Build apps with PowerShell by composing `New-MUI*` cmdlets, one for every Material UI component and every property it supports.

Only the free, MIT-licensed `@mui/material` packages are used. **MUI X (data grid, date pickers, charts, tree view) is not used**, so there are no licensed controls.

## Requirements

- PowerShell Universal 2027.2.0 or later.
- Node.js 24 and npm are only needed to [build from source](#build-from-source). The published module ships with its client already built.

## Install

Install the module on the PowerShell Universal server from the PowerShell Gallery or the PowerShell Universal gallery page.

```powershell
Install-PSResource -Name PowerShellUniversal.Mui
```

PowerShell Universal finds the framework because the module is tagged `PSUAppFramework` and ships `wwwroot\index.html`.

## Create an app

Register an app that uses the framework, then write its script with the cmdlets.

```powershell
New-PSUApp -Name 'Hello' -BaseUrl '/hello' -FilePath 'hello.ps1' -Framework 'PowerShellUniversal.Mui'
```

```powershell
# hello.ps1
New-MUIApp -Title 'Hello' -Content {
    New-MUITypography -Variant h4 -Content 'Hello, world!'
    New-MUIButton -Variant contained -Content 'Click me' -OnClick {
        Show-MUISnackbar -Message 'Clicked'
    }
}
```

Apps with several pages use `New-MUIPage`.

```powershell
$Pages = @(
    New-MUIPage -Name 'Home' -Icon Home -Content { New-MUITypography -Content 'Welcome' }
    New-MUIPage -Name 'Reports' -Icon BarChart -Content { New-MUITypography -Content 'Reports' }
)

New-MUIApp -Title 'Operations' -Pages $Pages -NavigationLayout Permanent
```

## Cmdlets

| Area | Cmdlets |
| --- | --- |
| App and pages | `New-MUIApp`, `New-MUIPage` |
| Components | `New-MUI<Component>` for every Material UI component, for example `New-MUITextField` (alias `New-MUITextbox`), `New-MUIButton`, `New-MUITable`, `New-MUIDialog` |
| Any element | `New-MUIElement` renders any HTML element or registered component by name |
| Dynamic content | `New-MUIDynamic` renders a script block and re-renders it on `Sync-MUIComponent` |
| Component control | `Get-MUIComponent`, `Set-MUIComponent`, `Add-MUIComponent`, `Remove-MUIComponent`, `Clear-MUIComponent`, `Select-MUIComponent`, `Sync-MUIComponent` |
| Feedback | `Show-MUISnackbar`, `Hide-MUISnackbar`, `Show-MUIDialog`, `Hide-MUIDialog`, `Show-MUIConfirm` |
| Forms | `Invoke-MUIForm`, `Test-MUIForm` |
| Browser | `Invoke-MUIRedirect`, `Invoke-MUIJavaScript`, `Set-MUIClipboard`, `Start-MUIDownload`, `Get-MUILocalStorage`, `Set-MUILocalStorage` |
| Theming | `New-MUITheme`, `Get-MUITheme`, `Set-MUITheme`, `Reset-MUITheme`, `New-MUIThemeProvider`, `Get-MUIColorScheme`, `Set-MUIColorScheme` |

Every exported cmdlet has comment-based help. Use `Get-Help New-MUIButton -Full` to see its properties.

## Theming

Basic theming takes a few colors and settings.

```powershell
$Theme = New-MUITheme -Primary '#6750A4' -Secondary '#7D5260' -BorderRadius 12 -FontFamily 'Inter'
New-MUIApp -Title 'Themed' -Theme $Theme -Content { New-MUIButton -Variant contained -Content 'Themed' }
```

Use `-DarkPrimary`, `-DarkBackground` and the related parameters to tune the dark color scheme. `New-MUIApp -DefaultColorScheme` chooses the initial scheme (`light`, `dark` or `system`), and users switch with the header button unless `-DisableColorSchemeToggle` hides it.

For anything beyond that, pass raw Material UI theme options to `-Typography`, `-Components` or `-Advanced`. Use `New-MUIThemeProvider` to apply a different theme to one part of a page.

## Context providers

The framework exposes Material UI's contexts through the module instead of making you write JavaScript:

- **Theme and color scheme**: `New-MUITheme`, `New-MUIThemeProvider`, `Get-MUIColorScheme`, `Set-MUIColorScheme`.
- **Snackbars and dialogs**: `Show-MUISnackbar`, `Show-MUIDialog` and `Show-MUIConfirm` open from any event handler, with no component placement needed.
- **Localization and direction**: `New-MUIApp -Locale` and `-RightToLeft`.
- **Navigation and roles**: `New-MUIPage -Role` limits a page to roles, and `New-MUIApp -NavigationLayout`, `-Navigation` and `-HideUserName` control the shell.

## Live documentation

`Docs\index.ps1` is a live documentation app that shows every component, its properties and runnable examples. Register it with the installed module's path.

```powershell
$Docs = Join-Path (Get-Module PowerShellUniversal.Mui -ListAvailable | Select-Object -First 1).ModuleBase 'Docs/index.ps1'
New-PSUApp -Name 'MUI Docs' -BaseUrl '/mui' -FilePath $Docs -Framework 'PowerShellUniversal.Mui'
```

## Build from source

From this folder:

```powershell
./build.ps1 -Configuration Release
./tools/Test-Module.ps1
```

`build.ps1` compiles the client with [Vite](https://vite.dev/) and the SWC React transform, then writes the publishable module to `output/`. The module in `output/` is what gets published. The source folder is not a working module on its own.

The component cmdlets and the documentation catalog are generated from the TypeScript declarations in the installed `@mui/material` package. After changing anything in `tools/`, regenerate and commit the result:

```powershell
npm run generate
```

CI fails when the generated files are out of date.

## Publishing

Run the **Build Material UI app framework** GitHub Action on `main` with `publish` enabled. It builds, verifies and publishes the contents of `output/` to the PowerShell Gallery. The generic **Publish to PowerShell Gallery** action refuses this folder because it has no build step.
