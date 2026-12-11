// Documentation for the generated New-MUI* cmdlets: Skeleton..Switch.
export default {
    Skeleton: {
        category: 'Feedback',
        synopsis: 'Creates a Material UI skeleton that displays a placeholder preview of content before the data loads.',
        description: 'A skeleton reserves the space of content that is still loading, which reduces the perceived load time. Use -Variant (text, rectangular, rounded or circular) with -Width and -Height to match the shape of the final content. -Animation chooses between pulse (the default), wave and $false to disable the animation.',
        examples: [
            {
                title: 'Variants',
                description: 'The four skeleton shapes: a line of text, a circle, a rectangle and a rounded rectangle.',
                code: `New-MUIStack -Spacing 1 -Content {
    New-MUISkeleton -Variant text -Sx @{ fontSize = '1rem' }
    New-MUISkeleton -Variant circular -Width 40 -Height 40
    New-MUISkeleton -Variant rectangular -Width 210 -Height 60
    New-MUISkeleton -Variant rounded -Width 210 -Height 60
}`,
            },
            {
                title: 'Animations',
                description: 'The default pulse animation, the wave animation and no animation.',
                code: `New-MUIBox -Sx @{ width = 300 } -Content {
    New-MUISkeleton
    New-MUISkeleton -Animation wave
    New-MUISkeleton -Animation $false
}`,
            },
            {
                title: 'Loading placeholder',
                description: 'A card made of skeletons is shown while the server builds the real card.',
                code: `New-MUIDynamic -Id 'skeletonEx3' -LoadingComponent {
    New-MUICard -Sx @{ maxWidth = 345 } -Content {
        New-MUICardHeader -Avatar (New-MUISkeleton -Variant circular -Width 40 -Height 40) -Title (New-MUISkeleton -Width '80%') -Subheader (New-MUISkeleton -Width '40%')
        New-MUISkeleton -Variant rectangular -Height 140
        New-MUICardContent -Content {
            New-MUISkeleton
            New-MUISkeleton -Width '60%'
        }
    }
} -Content {
    Start-Sleep -Seconds 2
    New-MUICard -Sx @{ maxWidth = 345 } -Content {
        New-MUICardHeader -Avatar (New-MUIAvatar -Content 'R') -Title 'Shrimp and Chorizo Paella' -Subheader 'September 14, 2016'
        New-MUICardMedia -Image 'https://mui.com/static/images/cards/paella.jpg' -Title 'Paella dish' -Sx @{ height = 140 }
        New-MUICardContent -Content {
            New-MUITypography -Variant body2 -Content 'This impressive paella is a perfect party dish and a fun meal to cook together with your guests.'
        }
    }
}`,
            },
        ],
    },
    Slide: {
        category: 'Transitions',
        synopsis: 'Creates a Material UI slide transition that slides its child in from the edge of the screen or of a container.',
        description: 'Slide animates a single child into view when -In is set and out of view when it is cleared; toggle it from the server with Set-MUIComponent. -Direction (up, down, left or right) sets the direction in which the child moves as it enters, and -Container takes the Id of another component to slide from its edge instead of the edge of the screen. -MountOnEnter and -UnmountOnExit keep the child out of the page while it is hidden, and -Timeout sets the duration in milliseconds.',
        examples: [
            {
                title: 'Simple slide',
                description: 'A switch slides a paper up from the bottom of the screen.',
                code: `New-MUIBox -Sx @{ height = 180 } -Content {
    New-MUIFormControlLabel -Label 'Show' -Control (New-MUISwitch -OnChange {
        Set-MUIComponent -Id 'slideEx1' -Properties @{ in = $EventData }
    })
    New-MUISlide -Id 'slideEx1' -Direction up -MountOnEnter -UnmountOnExit -Content {
        New-MUIPaper -Elevation 4 -Sx @{ width = 120; height = 100; m = 1; p = 2 } -Content 'Hello!'
    }
}`,
            },
            {
                title: 'Slide relative to a container',
                description: 'The paper slides in from the bottom of the box instead of the bottom of the screen.',
                code: `New-MUIBox -Id 'slideEx2Container' -Sx @{ width = 260; height = 160; p = 2; overflow = 'hidden'; borderRadius = 1; bgcolor = 'action.hover' } -Content {
    New-MUIButton -Variant contained -Content 'Toggle' -OnClick {
        $shown = Get-MUIComponent -Id 'slideEx2' -Property in
        Set-MUIComponent -Id 'slideEx2' -Properties @{ in = -not $shown }
    }
    New-MUISlide -Id 'slideEx2' -Direction up -Container 'slideEx2Container' -Content {
        New-MUIPaper -Elevation 4 -Sx @{ mt = 2; p = 2 } -Content 'I slide in from the bottom of the box.'
    }
}`,
            },
            {
                title: 'Slide in on load',
                description: 'An alert that slides in from the left over one second when the page loads.',
                code: `New-MUISlide -In -Appear -Direction right -Timeout @{ enter = 1000; exit = 300 } -Content {
    New-MUIAlert -Severity info -Content 'This alert slides in from the left when the page loads.'
}`,
            },
        ],
    },
    Slider: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI slider that lets users select a value or a range of values along a bar.',
        description: 'A slider reflects a range of values along a bar, from which users select a single value or, when -DefaultValue is an array of two numbers, a range. Use -Min, -Max and -Step to define the allowed values, -Marks to show tick marks and -ValueLabelDisplay to show the value above the thumb. The client keeps track of the value; -OnChange runs on the server with the new value in $EventData while the thumb moves, and -OnChangeCommitted runs once when it is released.',
        examples: [
            {
                title: 'Continuous slider',
                description: 'A volume slider between two icons that reports the value when the thumb is released.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center'; width = 250 } -Content {
    New-MUIIcon -Icon 'VolumeDown'
    New-MUISlider -Id 'sliderEx1' -AriaLabel 'Volume' -DefaultValue 30 -OnChangeCommitted {
        $volume = Get-MUIComponent -Id 'sliderEx1' -Property value
        Show-MUISnackbar -Message "Volume set to $volume"
    }
    New-MUIIcon -Icon 'VolumeUp'
}`,
            },
            {
                title: 'Discrete sliders',
                description: 'Snaps the thumb to steps of 10 with a mark on each step, or to a set of custom marks with labels.',
                code: `New-MUIBox -Sx @{ width = 300 } -Content {
    New-MUISlider -AriaLabel 'Temperature' -DefaultValue 30 -Min 10 -Max 110 -Step 10 -Marks $true -ValueLabelDisplay auto
    New-MUISlider -AriaLabel 'Custom marks' -DefaultValue 20 -Step 10 -ValueLabelDisplay auto -GetAriaValueText (New-MUIFunction -Script '(value) => value + "°C"') -Marks @(
        @{ value = 0; label = '0°C' }
        @{ value = 20; label = '20°C' }
        @{ value = 37; label = '37°C' }
        @{ value = 100; label = '100°C' }
    )
}`,
            },
            {
                title: 'Range slider',
                description: 'Two thumbs select a range that the server reads when the button is clicked.',
                code: `New-MUIBox -Sx @{ width = 300 } -Content {
    New-MUISlider -Id 'sliderEx3' -GetAriaLabel (New-MUIFunction -Script '() => "Temperature range"') -DefaultValue @(20, 37) -ValueLabelDisplay auto -DisableSwap
    New-MUIButton -Content 'Read range' -OnClick {
        $range = Get-MUIComponent -Id 'sliderEx3' -Property value
        Show-MUISnackbar -Message "From $($range[0]) to $($range[1])"
    }
}`,
            },
            {
                title: 'Vertical, colored and disabled sliders',
                description: 'Vertical sliders in a row: the default, a small secondary slider with a permanent value label and a disabled one.',
                code: `New-MUIStack -Direction row -Spacing 4 -Sx @{ height = 200; pt = 4 } -Content {
    New-MUISlider -Orientation vertical -AriaLabel 'Default' -DefaultValue 30
    New-MUISlider -Orientation vertical -AriaLabel 'Small' -DefaultValue 50 -Size small -Color secondary -ValueLabelDisplay on
    New-MUISlider -Orientation vertical -AriaLabel 'Disabled' -DefaultValue 70 -Disabled
}`,
            },
        ],
    },
    Snackbar: {
        category: 'Feedback',
        synopsis: 'Creates a Material UI snackbar that shows a brief message about an app process at the bottom of the screen.',
        description: 'A snackbar informs users of a process that the app has performed or will perform. It starts closed unless -Open is set, so open it from the server with Set-MUIComponent; it closes itself after -AutoHideDuration milliseconds or when the user clicks away. Set the text with -Message, add buttons with -Action and position it with -AnchorOrigin. For one-off notifications Show-MUISnackbar is simpler.',
        examples: [
            {
                title: 'Simple snackbar',
                description: 'A button opens a snackbar with an UNDO action that closes it.',
                code: `New-MUIBox -Content {
    New-MUIButton -Content 'Open Snackbar' -OnClick {
        Set-MUIComponent -Id 'snackbarEx1' -Properties @{ open = $true }
    }
    New-MUISnackbar -Id 'snackbarEx1' -AutoHideDuration 6000 -Message 'Note archived' -Action (
        New-MUIButton -Content 'UNDO' -Color secondary -Size small -OnClick {
            Set-MUIComponent -Id 'snackbarEx1' -Properties @{ open = $false }
            Show-MUISnackbar -Message 'Note restored' -Severity success
        }
    )
}`,
            },
            {
                title: 'Positioned snackbars',
                description: 'Snackbars anchored to the top center and the bottom right of the screen.',
                code: `New-MUIStack -Direction row -Spacing 1 -Content {
    New-MUIButton -Variant outlined -Content 'Top-center' -OnClick {
        Set-MUIComponent -Id 'snackbarEx2Top' -Properties @{ open = $true }
    }
    New-MUIButton -Variant outlined -Content 'Bottom-right' -OnClick {
        Set-MUIComponent -Id 'snackbarEx2Bottom' -Properties @{ open = $true }
    }
    New-MUISnackbar -Id 'snackbarEx2Top' -AnchorOrigin @{ vertical = 'top'; horizontal = 'center' } -AutoHideDuration 3000 -Message 'I love snacks'
    New-MUISnackbar -Id 'snackbarEx2Bottom' -AnchorOrigin @{ vertical = 'bottom'; horizontal = 'right' } -AutoHideDuration 3000 -Message 'Bottom right'
}`,
            },
            {
                title: 'Snackbar with an alert',
                description: 'An alert inside the snackbar replaces the default content; its close button closes the snackbar.',
                code: `New-MUIBox -Content {
    New-MUIButton -Variant outlined -Content 'Save settings' -OnClick {
        Set-MUIComponent -Id 'snackbarEx3' -Properties @{ open = $true }
    }
    New-MUISnackbar -Id 'snackbarEx3' -AutoHideDuration 6000 -Content {
        New-MUIAlert -Severity success -Variant filled -Sx @{ width = '100%' } -Content 'Your settings were saved.' -OnClose {
            Set-MUIComponent -Id 'snackbarEx3' -Properties @{ open = $false }
        }
    }
}`,
            },
            {
                title: 'Message from the server',
                description: 'The server computes the message and opens the snackbar in a single update.',
                code: `New-MUIBox -Content {
    New-MUIButton -Variant contained -Content 'Count processes' -OnClick {
        $count = (Get-Process).Count
        Set-MUIComponent -Id 'snackbarEx4' -Properties @{ open = $true; message = "$count processes are running." }
    }
    New-MUISnackbar -Id 'snackbarEx4' -AutoHideDuration 4000 -AnchorOrigin @{ vertical = 'bottom'; horizontal = 'center' }
}`,
            },
        ],
    },
    SnackbarContent: {
        category: 'Feedback',
        synopsis: 'Creates the Material UI content surface of a snackbar.',
        description: 'SnackbarContent renders the surface, message and actions of a snackbar without the positioning and timing logic of Snackbar. Use it to show a static, snackbar-style message on a page with -Message and -Action, or inside a Snackbar to customize its content.',
        examples: [
            {
                title: 'Static messages',
                description: 'Snackbar contents with actions; the Dismiss button removes its message from the page.',
                code: `New-MUIStack -Spacing 2 -Sx @{ maxWidth = 600 } -Content {
    New-MUISnackbarContent -Message 'I love snacks.' -Action (New-MUIButton -Color secondary -Size small -Content 'lorem ipsum dolorem')
    New-MUISnackbarContent -Id 'snackbarContentEx1' -Message 'I love candy. I love cookies. I love cupcakes.' -Action (
        New-MUIButton -Color secondary -Size small -Content 'Dismiss' -OnClick {
            Remove-MUIComponent -Id 'snackbarContentEx1'
        }
    )
}`,
            },
            {
                title: 'Custom colors',
                description: 'A success-colored message with an icon as its action.',
                code: `New-MUISnackbarContent -Sx @{ bgcolor = 'success.main'; color = 'success.contrastText'; maxWidth = 600 } -Message 'Backup completed successfully.' -Action (New-MUIIcon -Icon 'CheckCircle')`,
            },
        ],
    },
    SpeedDial: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI speed dial, a floating action button that reveals related actions.',
        description: 'When hovered or clicked, a speed dial displays 3 to 6 related actions placed as SpeedDialAction children. MUI requires an accessible label in the ariaLabel prop, so pass it with -Props (the -AriaLabel parameter sets the HTML aria-label attribute instead). Set the main button icon with -Icon, usually a SpeedDialIcon, and the opening direction with -Direction. The speed dial opens and closes by itself, -OnOpen and -OnClose run on the server and Set-MUIComponent can change its open property.',
        examples: [
            {
                title: 'Basic speed dial',
                description: 'A speed dial in the bottom-right corner of a box with four actions.',
                code: `New-MUIBox -Sx @{ height = 320; transform = 'translateZ(0px)'; flexGrow = 1 } -Content {
    New-MUISpeedDial -Props @{ ariaLabel = 'SpeedDial basic example' } -Sx @{ position = 'absolute'; bottom = 16; right = 16 } -Icon (New-MUISpeedDialIcon) -Content {
        New-MUISpeedDialAction -Icon (New-MUIIcon -Icon 'FileCopy') -Title 'Copy' -OnClick { Show-MUISnackbar -Message 'Copy' }
        New-MUISpeedDialAction -Icon (New-MUIIcon -Icon 'Save') -Title 'Save' -OnClick { Show-MUISnackbar -Message 'Save' }
        New-MUISpeedDialAction -Icon (New-MUIIcon -Icon 'Print') -Title 'Print' -OnClick { Show-MUISnackbar -Message 'Print' }
        New-MUISpeedDialAction -Icon (New-MUIIcon -Icon 'Share') -Title 'Share' -OnClick { Show-MUISnackbar -Message 'Share' }
    }
}`,
            },
            {
                title: 'Direction and closing from the server',
                description: 'The speed dial opens to the left, shows an edit icon while open and closes after an action runs.',
                code: `New-MUIBox -Sx @{ height = 120; transform = 'translateZ(0px)' } -Content {
    New-MUISpeedDial -Id 'speedDialEx2' -Props @{ ariaLabel = 'Edit actions' } -Direction left -Sx @{ position = 'absolute'; top = 16; right = 16 } -Icon (New-MUISpeedDialIcon -OpenIcon (New-MUIIcon -Icon 'Edit')) -Content {
        New-MUISpeedDialAction -Icon (New-MUIIcon -Icon 'Save') -Title 'Save' -OnClick {
            Set-MUIComponent -Id 'speedDialEx2' -Properties @{ open = $false }
            Show-MUISnackbar -Message 'Saved' -Severity success
        }
        New-MUISpeedDialAction -Icon (New-MUIIcon -Icon 'Delete') -Title 'Delete' -OnClick {
            Set-MUIComponent -Id 'speedDialEx2' -Properties @{ open = $false }
            Show-MUISnackbar -Message 'Deleted' -Severity warning
        }
    }
}`,
            },
            {
                title: 'Persistent action labels',
                description: 'The action labels stay visible next to the buttons while the speed dial is open.',
                code: `New-MUIBox -Sx @{ height = 330; transform = 'translateZ(0px)' } -Content {
    New-MUISpeedDial -Props @{ ariaLabel = 'SpeedDial with labels' } -Sx @{ position = 'absolute'; bottom = 16; right = 16 } -Icon (New-MUISpeedDialIcon) -Content {
        New-MUISpeedDialAction -Icon (New-MUIIcon -Icon 'FileCopy') -SlotProps @{ tooltip = @{ open = $true; title = 'Copy' } }
        New-MUISpeedDialAction -Icon (New-MUIIcon -Icon 'Save') -SlotProps @{ tooltip = @{ open = $true; title = 'Save' } }
        New-MUISpeedDialAction -Icon (New-MUIIcon -Icon 'Print') -SlotProps @{ tooltip = @{ open = $true; title = 'Print' } }
    }
}`,
            },
        ],
    },
    SpeedDialAction: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI speed dial action, one of the buttons revealed by a speed dial.',
        description: 'Place SpeedDialAction components inside a SpeedDial. Set the button icon with -Icon, the tooltip text with -Title and the server code to run with -OnClick. To show the label permanently next to the button, pass -SlotProps @{ tooltip = @{ open = $true; title = ... } } instead of -Title.',
        examples: [
            {
                title: 'Actions that run server code',
                description: 'Actions that copy to the clipboard, download a CSV report and show a message.',
                code: `New-MUIBox -Sx @{ height = 260; transform = 'translateZ(0px)' } -Content {
    New-MUISpeedDial -Props @{ ariaLabel = 'Report actions' } -Sx @{ position = 'absolute'; bottom = 16; right = 16 } -Icon (New-MUISpeedDialIcon) -Content {
        New-MUISpeedDialAction -Icon (New-MUIIcon -Icon 'ContentCopy') -Title 'Copy the computer name' -OnClick {
            Set-MUIClipboard -Data ([System.Environment]::MachineName)
            Show-MUISnackbar -Message 'Copied to the clipboard'
        }
        New-MUISpeedDialAction -Icon (New-MUIIcon -Icon 'Download') -Title 'Download a report' -OnClick {
            $report = Get-Process | Sort-Object -Property WorkingSet64 -Descending | Select-Object -First 10 -Property Name, Id | ConvertTo-Csv -NoTypeInformation | Out-String
            Start-MUIDownload -FileName 'processes.csv' -StringData $report
        }
        New-MUISpeedDialAction -Icon (New-MUIIcon -Icon 'Share') -Title 'Share' -OnClick {
            Show-MUISnackbar -Message 'Shared with the team' -Severity success
        }
    }
}`,
            },
        ],
    },
    SpeedDialIcon: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI speed dial icon that switches between two icons when the speed dial opens.',
        description: 'Use SpeedDialIcon as the -Icon of a SpeedDial. Without parameters it shows a plus sign that rotates when the speed dial opens; -Icon replaces the closed icon and -OpenIcon shows a different icon while the speed dial is open.',
        examples: [
            {
                title: 'Custom open icon',
                description: 'A menu icon that turns into a close icon when the speed dial opens.',
                code: `New-MUIBox -Sx @{ height = 260; transform = 'translateZ(0px)' } -Content {
    New-MUISpeedDial -Props @{ ariaLabel = 'Navigation' } -Sx @{ position = 'absolute'; bottom = 16; right = 16 } -Icon (
        New-MUISpeedDialIcon -Icon (New-MUIIcon -Icon 'Menu') -OpenIcon (New-MUIIcon -Icon 'Close')
    ) -Content {
        New-MUISpeedDialAction -Icon (New-MUIIcon -Icon 'Home') -Title 'Home' -OnClick { Show-MUISnackbar -Message 'Home' }
        New-MUISpeedDialAction -Icon (New-MUIIcon -Icon 'Settings') -Title 'Settings' -OnClick { Show-MUISnackbar -Message 'Settings' }
    }
}`,
            },
        ],
    },
    Stack: {
        category: 'Layout',
        synopsis: 'Creates a Material UI stack that arranges its children along a vertical or horizontal axis.',
        description: 'Stack manages the layout of its immediate children along the vertical or horizontal axis, with optional spacing and dividers between each child. Set -Direction to column (the default), row, column-reverse or row-reverse, -Spacing to a multiple of the theme spacing and -Divider to a component inserted between the children. -Direction and -Spacing also accept a hashtable of breakpoints for responsive layouts, and -UseFlexGap keeps the spacing when the children wrap.',
        examples: [
            {
                title: 'Basic stack',
                description: 'Three items stacked vertically with spacing between them.',
                code: `New-MUIStack -Spacing 2 -Content {
    foreach ($i in 1..3) {
        New-MUIPaper -Sx @{ p = 1; textAlign = 'center' } -Content "Item $i"
    }
}`,
            },
            {
                title: 'Row with dividers',
                description: 'A horizontal stack with a vertical divider between each item.',
                code: `New-MUIStack -Direction row -Spacing 2 -Divider (New-MUIDivider -Orientation vertical -FlexItem) -Content {
    New-MUIPaper -Sx @{ p = 1 } -Content 'Item 1'
    New-MUIPaper -Sx @{ p = 1 } -Content 'Item 2'
    New-MUIPaper -Sx @{ p = 1 } -Content 'Item 3'
}`,
            },
            {
                title: 'Responsive values',
                description: 'The items are stacked vertically on extra-small screens and in a row from the small breakpoint, with more spacing on larger screens.',
                code: `New-MUIStack -Direction @{ xs = 'column'; sm = 'row' } -Spacing @{ xs = 1; sm = 2; md = 4 } -Content {
    New-MUIPaper -Sx @{ p = 1 } -Content 'Item 1'
    New-MUIPaper -Sx @{ p = 1 } -Content 'Item 2'
    New-MUIPaper -Sx @{ p = 1 } -Content 'Item 3'
}`,
            },
            {
                title: 'Wrapping with flexbox gap',
                description: 'Chips wrap onto several lines and keep the same spacing in both directions.',
                code: `New-MUIStack -Direction row -Spacing 1 -UseFlexGap -Sx @{ flexWrap = 'wrap'; maxWidth = 280 } -Content {
    foreach ($tag in 'PowerShell', 'Automation', 'REST APIs', 'Scheduling', 'Apps', 'Material UI', 'Git') {
        New-MUIChip -Label $tag
    }
}`,
            },
        ],
    },
    Step: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI step, one step of a stepper.',
        description: 'Place Step components inside a Stepper, each containing a StepLabel or a StepButton. The Stepper sets the active, completed and disabled state of each step from its -ActiveStep; -Active, -Completed and -Disabled override that state for a single step, which is useful in non-linear steppers.',
        examples: [
            {
                title: 'Completed and disabled steps',
                description: 'The third step is marked as completed and the last one is disabled, regardless of the active step.',
                code: `New-MUIStepper -ActiveStep 1 -Content {
    New-MUIStep -Content { New-MUIStepLabel -Content 'Select campaign settings' }
    New-MUIStep -Content { New-MUIStepLabel -Content 'Create an ad group' }
    New-MUIStep -Completed -Content { New-MUIStepLabel -Content 'Create an ad' }
    New-MUIStep -Disabled -Content { New-MUIStepLabel -Content 'Publish' }
}`,
            },
        ],
    },
    StepButton: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI step button, a clickable step label for non-linear steppers.',
        description: 'Use StepButton instead of StepLabel inside a Step to let users jump to that step. The Stepper does not change its active step by itself, so update -ActiveStep from -OnClick with Set-MUIComponent. -Optional adds a caption below the label.',
        examples: [
            {
                title: 'Non-linear stepper',
                description: 'Clicking a step makes it the active step.',
                code: `New-MUIStepper -Id 'stepButtonEx1' -NonLinear -ActiveStep 0 -Content {
    New-MUIStep -Content {
        New-MUIStepButton -Content 'Select campaign settings' -OnClick {
            Set-MUIComponent -Id 'stepButtonEx1' -Properties @{ activeStep = 0 }
        }
    }
    New-MUIStep -Content {
        New-MUIStepButton -Content 'Create an ad group' -Optional (New-MUITypography -Variant caption -Content 'Optional') -OnClick {
            Set-MUIComponent -Id 'stepButtonEx1' -Properties @{ activeStep = 1 }
        }
    }
    New-MUIStep -Content {
        New-MUIStepButton -Content 'Create an ad' -OnClick {
            Set-MUIComponent -Id 'stepButtonEx1' -Properties @{ activeStep = 2 }
        }
    }
}`,
            },
        ],
    },
    StepConnector: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI step connector, the line drawn between the steps of a stepper.',
        description: 'A Stepper draws a StepConnector between its steps automatically. Pass your own to the -Connector parameter of the Stepper to restyle the line, typically with -Sx selectors that target the MuiStepConnector-line class and the Mui-active and Mui-completed states.',
        examples: [
            {
                title: 'Custom connector',
                description: 'A thicker line that is green before completed steps and blue before the active step.',
                code: `New-MUIStepper -AlternativeLabel -ActiveStep 1 -Connector (
    New-MUIStepConnector -Sx @{
        '& .MuiStepConnector-line' = @{ borderTopWidth = 3; borderRadius = 1; borderColor = 'divider' }
        '&.Mui-active .MuiStepConnector-line' = @{ borderColor = 'primary.main' }
        '&.Mui-completed .MuiStepConnector-line' = @{ borderColor = 'success.main' }
    }
) -Content {
    foreach ($label in 'Select campaign settings', 'Create an ad group', 'Create an ad') {
        New-MUIStep -Content { New-MUIStepLabel -Content $label }
    }
}`,
            },
        ],
    },
    StepContent: {
        category: 'Navigation',
        synopsis: 'Creates the Material UI content area of a step in a vertical stepper.',
        description: 'StepContent holds the details of a step in a vertical Stepper and is only shown, with a collapse animation, while that step is active. Put the description of the step and its Continue and Back buttons in it, and move the Stepper with Set-MUIComponent.',
        examples: [
            {
                title: 'Vertical stepper',
                description: 'Each step shows its description and buttons that move to the next or previous step.',
                code: `New-MUIStepper -Id 'stepContentEx1' -Orientation vertical -ActiveStep 0 -Content {
    $steps = @(
        @{ Label = 'Select campaign settings'; Text = 'For each ad campaign that you create, you can control how much you are willing to spend.' }
        @{ Label = 'Create an ad group'; Text = 'An ad group contains one or more ads which target a shared set of keywords.' }
        @{ Label = 'Create an ad'; Text = 'Try out different ad text to see what brings in the most customers.' }
    )
    foreach ($step in $steps) {
        New-MUIStep -Content {
            New-MUIStepLabel -Content $step.Label
            New-MUIStepContent -Content {
                New-MUITypography -Content $step.Text
                New-MUIButton -Variant contained -Size small -Sx @{ mt = 1; mr = 1 } -Content 'Continue' -OnClick {
                    $active = Get-MUIComponent -Id 'stepContentEx1' -Property activeStep
                    Set-MUIComponent -Id 'stepContentEx1' -Properties @{ activeStep = [Math]::Min($active + 1, 3) }
                }
                New-MUIButton -Size small -Sx @{ mt = 1 } -Content 'Back' -OnClick {
                    $active = Get-MUIComponent -Id 'stepContentEx1' -Property activeStep
                    Set-MUIComponent -Id 'stepContentEx1' -Properties @{ activeStep = [Math]::Max($active - 1, 0) }
                }
            }
        }
    }
}`,
            },
        ],
    },
    StepIcon: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI step icon, the numbered circle or check mark shown in a step label.',
        description: 'StepLabel renders a StepIcon automatically. Use it directly to show step states in your own layouts: -Icon sets the number or text in the circle, -Active highlights it, -Completed replaces it with a check mark and -Error with a warning icon.',
        examples: [
            {
                title: 'Step states',
                description: 'A completed, an active, a failed and an inactive step icon.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
    New-MUIStepIcon -Icon 1 -Completed
    New-MUIStepIcon -Icon 2 -Active
    New-MUIStepIcon -Icon 3 -Error
    New-MUIStepIcon -Icon 4
}`,
            },
        ],
    },
    StepLabel: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI step label that shows the icon and title of a step.',
        description: 'Place a StepLabel inside a Step to display its number and title. Use -Optional to add a caption below the title, -Error to mark the step as failed and -Icon to replace the numbered circle with your own icon.',
        examples: [
            {
                title: 'Error and optional text',
                description: 'The second step shows an error state with an explanation below its title.',
                code: `New-MUIStepper -ActiveStep 1 -Content {
    New-MUIStep -Content { New-MUIStepLabel -Content 'Select campaign settings' }
    New-MUIStep -Content {
        New-MUIStepLabel -Error -Optional (New-MUITypography -Variant caption -Color error -Content 'Alert message') -Content 'Create an ad group'
    }
    New-MUIStep -Content { New-MUIStepLabel -Content 'Create an ad' }
}`,
            },
            {
                title: 'Custom icons',
                description: 'Material icons replace the numbered circles.',
                code: `New-MUIStepper -AlternativeLabel -ActiveStep 1 -Content {
    New-MUIStep -Content { New-MUIStepLabel -Icon (New-MUIIcon -Icon 'Settings' -Color success) -Content 'Settings' }
    New-MUIStep -Content { New-MUIStepLabel -Icon (New-MUIIcon -Icon 'GroupAdd' -Color primary) -Content 'Add a group' }
    New-MUIStep -Content { New-MUIStepLabel -Icon (New-MUIIcon -Icon 'VideoLabel' -Color disabled) -Content 'Create an ad' }
}`,
            },
        ],
    },
    Stepper: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI stepper that shows progress through a sequence of logical and numbered steps.',
        description: 'A stepper contains Step components, each with a StepLabel or a StepButton, and highlights the step at the zero-based -ActiveStep index. The browser does not change the active step, so move it from the server with Set-MUIComponent and read it with Get-MUIComponent. Use -Orientation vertical with StepContent for vertical steppers, -AlternativeLabel to place the labels below the icons and -NonLinear to let users visit the steps in any order.',
        examples: [
            {
                title: 'Linear stepper',
                description: 'Back and Next buttons read the active step on the server and move the stepper.',
                code: `New-MUIBox -Sx @{ width = '100%' } -Content {
    New-MUIStepper -Id 'stepperEx1' -ActiveStep 0 -Content {
        New-MUIStep -Content { New-MUIStepLabel -Content 'Select campaign settings' }
        New-MUIStep -Content { New-MUIStepLabel -Content 'Create an ad group' -Optional (New-MUITypography -Variant caption -Content 'Optional') }
        New-MUIStep -Content { New-MUIStepLabel -Content 'Create an ad' }
    }
    New-MUIStack -Direction row -Sx @{ pt = 2; justifyContent = 'space-between' } -Content {
        New-MUIButton -Content 'Back' -OnClick {
            $step = Get-MUIComponent -Id 'stepperEx1' -Property activeStep
            if ($step -gt 0) {
                Set-MUIComponent -Id 'stepperEx1' -Properties @{ activeStep = $step - 1 }
            }
        }
        New-MUIButton -Variant contained -Content 'Next' -OnClick {
            $step = Get-MUIComponent -Id 'stepperEx1' -Property activeStep
            if ($step -lt 3) {
                Set-MUIComponent -Id 'stepperEx1' -Properties @{ activeStep = $step + 1 }
            }
            if ($step -eq 2) {
                Show-MUISnackbar -Message 'All steps completed - you are finished!' -Severity success
            }
        }
    }
}`,
            },
            {
                title: 'Alternative label',
                description: 'The labels are placed below the step icons.',
                code: `New-MUIStepper -ActiveStep 1 -AlternativeLabel -Content {
    foreach ($label in 'Select master blaster campaign settings', 'Create an ad group', 'Create an ad') {
        New-MUIStep -Content { New-MUIStepLabel -Content $label }
    }
}`,
            },
            {
                title: 'Progress driven by the server',
                description: 'A server script moves a vertical stepper through the stages of a deployment.',
                code: `New-MUIBox -Content {
    New-MUIButton -Variant contained -Content 'Run deployment' -OnClick {
        foreach ($i in 0..3) {
            Set-MUIComponent -Id 'stepperEx3' -Properties @{ activeStep = $i }
            Start-Sleep -Seconds 1
        }
        Show-MUISnackbar -Message 'Deployment finished' -Severity success
    }
    New-MUIStepper -Id 'stepperEx3' -Orientation vertical -ActiveStep -1 -Sx @{ mt = 2 } -Content {
        foreach ($stage in 'Build', 'Test', 'Deploy') {
            New-MUIStep -Content {
                New-MUIStepLabel -Content $stage
                New-MUIStepContent -Content (New-MUITypography -Variant body2 -Content "$stage in progress...")
            }
        }
    }
}`,
            },
        ],
    },
    SvgIcon: {
        category: 'Data display',
        synopsis: 'Creates a Material UI SVG icon from your own SVG path data.',
        description: 'SvgIcon wraps raw SVG children, such as path elements created with New-MUIElement, in an icon that follows the theme sizes and colors. Use -Color and -FontSize to style it, -ViewBox when the drawing does not use the default 0 0 24 24 coordinates and -TitleAccess to give it an accessible title. For the built-in Material icons use New-MUIIcon instead.',
        examples: [
            {
                title: 'Colors',
                description: 'A home icon drawn from a single path in several theme colors and a custom HTML color.',
                code: `New-MUIStack -Direction row -Spacing 3 -Content {
    $homePath = 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z'
    foreach ($color in 'primary', 'secondary', 'success', 'action', 'disabled') {
        New-MUISvgIcon -Color $color -Content (New-MUIElement -Tag 'path' -Attributes @{ d = $homePath })
    }
    New-MUISvgIcon -HtmlColor '#e91e63' -Content (New-MUIElement -Tag 'path' -Attributes @{ d = $homePath })
}`,
            },
            {
                title: 'Sizes',
                description: 'The small, medium and large font sizes, and a custom size set with -Sx.',
                code: `New-MUIStack -Direction row -Spacing 3 -Sx @{ alignItems = 'center' } -Content {
    $homePath = 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z'
    foreach ($size in 'small', 'medium', 'large') {
        New-MUISvgIcon -FontSize $size -Content (New-MUIElement -Tag 'path' -Attributes @{ d = $homePath })
    }
    New-MUISvgIcon -Sx @{ fontSize = 48 } -Content (New-MUIElement -Tag 'path' -Attributes @{ d = $homePath })
}`,
            },
            {
                title: 'Custom view box',
                description: 'A target drawn with circles in a 100 by 100 coordinate system, with an accessible title.',
                code: `New-MUISvgIcon -ViewBox '0 0 100 100' -FontSize large -Color primary -TitleAccess 'Target' -Content {
    New-MUIElement -Tag 'circle' -Attributes @{ cx = 50; cy = 50; r = 42; fill = 'none'; stroke = 'currentColor'; strokeWidth = 12 }
    New-MUIElement -Tag 'circle' -Attributes @{ cx = 50; cy = 50; r = 18 }
}`,
            },
        ],
    },
    SwipeableDrawer: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI swipeable drawer that users can open and close with a swipe gesture on touch devices.',
        description: 'SwipeableDrawer is a temporary drawer that can also be swiped open from the screen edge set by -Anchor (left, right, top or bottom) and swiped closed. It starts closed unless -Open is set: open it from the server with Set-MUIComponent, and it closes itself when the user swipes it away or clicks the backdrop. -OnOpen and -OnClose run on the server, -SwipeAreaWidth sets the width of the invisible swipe area and -DisableSwipeToOpen turns off opening by swiping.',
        examples: [
            {
                title: 'Navigation drawer',
                description: 'A left drawer with a list whose items close the drawer.',
                code: `New-MUIBox -Content {
    New-MUIButton -Content 'Open drawer' -OnClick {
        Set-MUIComponent -Id 'swipeableDrawerEx1' -Properties @{ open = $true }
    }
    New-MUISwipeableDrawer -Id 'swipeableDrawerEx1' -Anchor left -Content {
        New-MUIBox -Sx @{ width = 250 } -Content {
            New-MUIList -Content {
                $items = @(
                    @{ Text = 'Inbox'; Icon = 'Inbox' }
                    @{ Text = 'Starred'; Icon = 'Star' }
                    @{ Text = 'Send email'; Icon = 'Send' }
                    @{ Text = 'Drafts'; Icon = 'Drafts' }
                )
                foreach ($item in $items) {
                    New-MUIListItem -DisablePadding -Content {
                        New-MUIListItemButton -OnClick {
                            Set-MUIComponent -Id 'swipeableDrawerEx1' -Properties @{ open = $false }
                        } -Content {
                            New-MUIListItemIcon -Content (New-MUIIcon -Icon $item.Icon)
                            New-MUIListItemText -Primary $item.Text
                        }
                    }
                }
            }
        }
    }
}`,
            },
            {
                title: 'Bottom drawer',
                description: 'A bottom drawer that can only be opened with the button and reports when it closes.',
                code: `New-MUIBox -Content {
    New-MUIButton -Variant outlined -Content 'Show details' -OnClick {
        Set-MUIComponent -Id 'swipeableDrawerEx2' -Properties @{ open = $true }
    }
    New-MUISwipeableDrawer -Id 'swipeableDrawerEx2' -Anchor bottom -DisableSwipeToOpen -OnClose {
        Show-MUISnackbar -Message 'Drawer closed'
    } -Content {
        New-MUIBox -Sx @{ p = 3 } -Content {
            New-MUITypography -Variant h6 -Content 'Server details'
            New-MUITypography -Variant body2 -Content "PowerShell $($PSVersionTable.PSVersion) on $([System.Environment]::MachineName)"
        }
    }
}`,
            },
        ],
    },
    Switch: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI switch that toggles the state of a single setting on or off.',
        description: 'Switches are the preferred way to adjust settings on mobile. The client tracks whether a switch is checked, so it works without server code; use -DefaultChecked to start checked, -Color and -Size to style it and a FormControlLabel to add a label. -OnChange runs on the server with the new checked state (a boolean) in $EventData.',
        examples: [
            {
                title: 'Basic switches',
                description: 'Checked, unchecked and disabled switches.',
                code: `New-MUIStack -Direction row -Content {
    New-MUISwitch -DefaultChecked -SlotProps @{ input = @{ 'aria-label' = 'Switch demo' } }
    New-MUISwitch -SlotProps @{ input = @{ 'aria-label' = 'Switch demo' } }
    New-MUISwitch -Disabled -DefaultChecked -SlotProps @{ input = @{ 'aria-label' = 'Switch demo' } }
    New-MUISwitch -Disabled -SlotProps @{ input = @{ 'aria-label' = 'Switch demo' } }
}`,
            },
            {
                title: 'Labels',
                description: 'Switches with labels in a form group, and a button that reads their state on the server.',
                code: `New-MUIBox -Content {
    New-MUIFormGroup -Content {
        New-MUIFormControlLabel -Label 'Label' -Control (New-MUISwitch -Id 'switchEx2Label' -DefaultChecked)
        New-MUIFormControlLabel -Label 'Required' -Required -Control (New-MUISwitch -Id 'switchEx2Required')
        New-MUIFormControlLabel -Label 'Disabled' -Disabled -Control (New-MUISwitch)
    }
    New-MUIButton -Content 'Read values' -OnClick {
        $label = [bool](Get-MUIComponent -Id 'switchEx2Label' -Property checked)
        $required = [bool](Get-MUIComponent -Id 'switchEx2Required' -Property checked)
        Show-MUISnackbar -Message "Label: $label, Required: $required"
    }
}`,
            },
            {
                title: 'React to changes',
                description: 'Updates a status text on the server each time the switch is toggled.',
                code: `New-MUIStack -Spacing 1 -Content {
    New-MUIFormControlLabel -Label 'Maintenance mode' -Control (New-MUISwitch -Id 'switchEx3' -Color warning -OnChange {
        $status = if ($EventData) { 'Maintenance mode is on.' } else { 'Maintenance mode is off.' }
        Set-MUIComponent -Id 'switchEx3Status' -Content $status
    })
    New-MUITypography -Id 'switchEx3Status' -Variant body2 -Content 'Maintenance mode is off.'
}`,
            },
            {
                title: 'Sizes and colors',
                description: 'A small switch, a medium switch and switches in each theme color.',
                code: `New-MUIStack -Direction row -Sx @{ alignItems = 'center' } -Content {
    New-MUISwitch -Size small -DefaultChecked
    New-MUISwitch -DefaultChecked
    foreach ($color in 'secondary', 'success', 'warning', 'error', 'default') {
        New-MUISwitch -Color $color -DefaultChecked
    }
}`,
            },
        ],
    },
};
