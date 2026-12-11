// Documentation for the generated New-MUI* cmdlets: Dialog..InputLabel.
export default {
    Dialog: {
        category: 'Feedback',
        synopsis: 'Creates a Material UI dialog that informs users about a task or asks them for a decision.',
        description: 'A dialog is a modal window that appears in front of the app content. Build it from a DialogTitle, a DialogContent and a DialogActions, give it an -Id and open it from the server with Set-MUIComponent and @{ open = $true }; it closes itself on a backdrop click or Escape and then runs -OnClose. Use -FullWidth with -MaxWidth to size it, -FullScreen for a full-page dialog and -Scroll to choose whether the paper or the page body scrolls. For a one-off dialog that you do not declare in the layout, use Show-MUIDialog.',
        examples: [
            {
                title: 'Alert dialog',
                description: 'A dialog that asks the user to agree or disagree; the Agree button has the focus.',
                code: `New-MUIBox -Content {
    New-MUIButton -Variant outlined -Content 'Open alert dialog' -OnClick {
        Set-MUIComponent -Id 'dialogEx1' -Properties @{ open = $true }
    }
    New-MUIDialog -Id 'dialogEx1' -AriaLabelledby 'dialogEx1Title' -AriaDescribedby 'dialogEx1Description' -Content {
        New-MUIDialogTitle -Id 'dialogEx1Title' -Content 'Use the location service?'
        New-MUIDialogContent -Content {
            New-MUIDialogContentText -Id 'dialogEx1Description' -Content 'Let apps determine your location. This means sending anonymous location data, even when no apps are running.'
        }
        New-MUIDialogActions -Content {
            New-MUIButton -Content 'Disagree' -OnClick {
                Set-MUIComponent -Id 'dialogEx1' -Properties @{ open = $false }
            }
            New-MUIButton -AutoFocus -Content 'Agree' -OnClick {
                Set-MUIComponent -Id 'dialogEx1' -Properties @{ open = $false }
                Show-MUISnackbar -Message 'The location service is on.' -Severity success
            }
        }
    }
}`,
            },
            {
                title: 'Form dialog',
                description: 'A dialog with a text field; the server reads the value when the user subscribes.',
                code: `New-MUIBox -Content {
    New-MUIButton -Variant outlined -Content 'Subscribe' -OnClick {
        Set-MUIComponent -Id 'dialogEx2' -Properties @{ open = $true }
    }
    New-MUIDialog -Id 'dialogEx2' -Content {
        New-MUIDialogTitle -Content 'Subscribe'
        New-MUIDialogContent -Content {
            New-MUIDialogContentText -Content 'To subscribe to this website, enter your email address here. We will send updates occasionally.'
            New-MUITextField -Id 'dialogEx2Email' -AutoFocus -Required -Margin dense -Label 'Email address' -Type email -FullWidth -Variant standard -Value ''
        }
        New-MUIDialogActions -Content {
            New-MUIButton -Content 'Cancel' -OnClick {
                Set-MUIComponent -Id 'dialogEx2' -Properties @{ open = $false }
            }
            New-MUIButton -Content 'Subscribe' -OnClick {
                $email = Get-MUIComponent -Id 'dialogEx2Email' -Property value
                if ([string]::IsNullOrWhiteSpace($email)) {
                    Show-MUISnackbar -Message 'Enter an email address.' -Severity warning
                    return
                }
                Set-MUIComponent -Id 'dialogEx2' -Properties @{ open = $false }
                Show-MUISnackbar -Message "Subscribed $email." -Severity success
            }
        }
    }
}`,
            },
            {
                title: 'Scrolling long content',
                description: 'A wide dialog whose paper scrolls, with dividers above and below the content.',
                code: `New-MUIBox -Content {
    New-MUIButton -Variant outlined -Content 'Release notes' -OnClick {
        Set-MUIComponent -Id 'dialogEx3' -Properties @{ open = $true }
    }
    New-MUIDialog -Id 'dialogEx3' -Scroll paper -FullWidth -MaxWidth md -Content {
        New-MUIDialogTitle -Content 'Release notes'
        New-MUIDialogContent -Dividers -Content {
            foreach ($i in 1..20) {
                New-MUIDialogContentText -GutterBottom -Content "Change $i. Cras mattis consectetur purus sit amet fermentum. Cras justo odio, dapibus ac facilisis in, egestas eget quam."
            }
        }
        New-MUIDialogActions -Content {
            New-MUIButton -Content 'Close' -OnClick {
                Set-MUIComponent -Id 'dialogEx3' -Properties @{ open = $false }
            }
        }
    }
}`,
            },
            {
                title: 'Full-screen dialog',
                description: 'A dialog that covers the whole page, with an app bar that holds the Close and Save buttons.',
                code: `New-MUIBox -Content {
    New-MUIButton -Variant outlined -Content 'Open full-screen dialog' -OnClick {
        Set-MUIComponent -Id 'dialogEx4' -Properties @{ open = $true }
    }
    New-MUIDialog -Id 'dialogEx4' -FullScreen -OnClose {
        Show-MUISnackbar -Message 'Closed without saving.'
    } -Content {
        New-MUIAppBar -Position relative -Content {
            New-MUIToolbar -Content {
                New-MUIIconButton -Edge start -Color inherit -AriaLabel 'close' -Content (New-MUIIcon -Icon 'Close') -OnClick {
                    Set-MUIComponent -Id 'dialogEx4' -Properties @{ open = $false }
                }
                New-MUITypography -Variant h6 -Component div -Sx @{ ml = 2; flex = 1 } -Content 'Sound'
                New-MUIButton -Color inherit -Content 'Save' -OnClick {
                    Set-MUIComponent -Id 'dialogEx4' -Properties @{ open = $false }
                    Show-MUISnackbar -Message 'Settings saved.' -Severity success
                }
            }
        }
        New-MUIList -Content {
            New-MUIListItemButton -Content (New-MUIListItemText -Primary 'Phone ringtone' -Secondary 'Titania')
            New-MUIDivider
            New-MUIListItemButton -Content (New-MUIListItemText -Primary 'Default notification ringtone' -Secondary 'Tethys')
        }
    }
}`,
            },
        ],
    },
    DialogActions: {
        category: 'Feedback',
        synopsis: 'Creates the Material UI actions area at the bottom of a dialog.',
        description: 'DialogActions aligns buttons at the bottom right of a Dialog, after the DialogContent. Put the confirming action last, and use -DisableSpacing to remove the margin between the buttons.',
        examples: [
            {
                title: 'Delete confirmation',
                description: 'Cancel and Delete actions; the destructive action uses the error color.',
                code: `New-MUIBox -Content {
    New-MUIButton -Color error -Variant outlined -Content 'Delete file' -OnClick {
        Set-MUIComponent -Id 'dialogActionsEx1' -Properties @{ open = $true }
    }
    New-MUIDialog -Id 'dialogActionsEx1' -Content {
        New-MUIDialogTitle -Content 'Delete report.pdf?'
        New-MUIDialogContent -Content {
            New-MUIDialogContentText -Content 'The file is removed permanently and cannot be restored.'
        }
        New-MUIDialogActions -Content {
            New-MUIButton -Content 'Cancel' -OnClick {
                Set-MUIComponent -Id 'dialogActionsEx1' -Properties @{ open = $false }
            }
            New-MUIButton -Variant contained -Color error -StartIcon (New-MUIIcon -Icon 'Delete') -Content 'Delete' -OnClick {
                Set-MUIComponent -Id 'dialogActionsEx1' -Properties @{ open = $false }
                Show-MUISnackbar -Message 'report.pdf was deleted.' -Severity info
            }
        }
    }
}`,
            },
        ],
    },
    DialogContent: {
        category: 'Feedback',
        synopsis: 'Creates the Material UI content area of a dialog.',
        description: 'DialogContent is the scrollable body of a Dialog, between the DialogTitle and the DialogActions. Use -Dividers to draw a line above and below it, which helps the user see that the content scrolls.',
        examples: [
            {
                title: 'Confirmation dialog',
                description: 'A list of radio buttons between dividers; OK reads the selected ringtone on the server.',
                code: `New-MUIBox -Content {
    New-MUIButton -Variant outlined -Content 'Choose ringtone' -OnClick {
        Set-MUIComponent -Id 'dialogContentEx1' -Properties @{ open = $true }
    }
    New-MUIDialog -Id 'dialogContentEx1' -MaxWidth xs -FullWidth -Content {
        New-MUIDialogTitle -Content 'Phone ringtone'
        New-MUIDialogContent -Dividers -Content {
            New-MUIRadioGroup -Id 'dialogContentEx1Ringtone' -Name 'ringtone' -Value 'Dione' -Content {
                foreach ($tone in 'Callisto', 'Dione', 'Ganymede', 'Hangouts Call', 'Luna', 'Oberon') {
                    New-MUIFormControlLabel -Value $tone -Label $tone -Control (New-MUIRadio)
                }
            }
        }
        New-MUIDialogActions -Content {
            New-MUIButton -Content 'Cancel' -OnClick {
                Set-MUIComponent -Id 'dialogContentEx1' -Properties @{ open = $false }
            }
            New-MUIButton -Content 'OK' -OnClick {
                $tone = Get-MUIComponent -Id 'dialogContentEx1Ringtone' -Property value
                Set-MUIComponent -Id 'dialogContentEx1' -Properties @{ open = $false }
                Show-MUISnackbar -Message "Ringtone set to $tone."
            }
        }
    }
}`,
            },
        ],
    },
    DialogContentText: {
        category: 'Feedback',
        synopsis: 'Creates the Material UI text of a dialog.',
        description: 'DialogContentText is a Typography styled for the body text of a Dialog and placed inside a DialogContent. Give it an -Id and pass that Id to the -AriaDescribedby parameter of the dialog so screen readers read it; the Typography parameters such as -Variant, -Color and -GutterBottom also apply.',
        examples: [
            {
                title: 'Dialog text',
                description: 'Two paragraphs of dialog text; the first one describes the dialog for assistive technology.',
                code: `New-MUIBox -Content {
    New-MUIButton -Variant outlined -Content 'Read the terms' -OnClick {
        Set-MUIComponent -Id 'dialogContentTextEx1' -Properties @{ open = $true }
    }
    New-MUIDialog -Id 'dialogContentTextEx1' -AriaDescribedby 'dialogContentTextEx1Text' -Content {
        New-MUIDialogTitle -Content 'Terms of service'
        New-MUIDialogContent -Content {
            New-MUIDialogContentText -Id 'dialogContentTextEx1Text' -GutterBottom -Content 'By using this service you agree to keep your credentials secret and to report any suspicious activity.'
            New-MUIDialogContentText -Variant body2 -Color textDisabled -Content 'Version 2.1'
        }
        New-MUIDialogActions -Content {
            New-MUIButton -Content 'Close' -OnClick {
                Set-MUIComponent -Id 'dialogContentTextEx1' -Properties @{ open = $false }
            }
        }
    }
}`,
            },
        ],
    },
    DialogTitle: {
        category: 'Feedback',
        synopsis: 'Creates the Material UI title of a dialog.',
        description: 'DialogTitle renders the heading of a Dialog as an h2 element. Give it an -Id and pass that Id to the -AriaLabelledby parameter of the dialog, and use -Sx to style it, for example to make room for a close button.',
        examples: [
            {
                title: 'Title with a close button',
                description: 'A close icon button positioned in the top-right corner, next to the title.',
                code: `New-MUIBox -Content {
    New-MUIButton -Variant outlined -Content 'Open dialog' -OnClick {
        Set-MUIComponent -Id 'dialogTitleEx1' -Properties @{ open = $true }
    }
    New-MUIDialog -Id 'dialogTitleEx1' -AriaLabelledby 'dialogTitleEx1Title' -Content {
        New-MUIDialogTitle -Id 'dialogTitleEx1Title' -Sx @{ m = 0; p = 2 } -Content 'Modal title'
        New-MUIIconButton -AriaLabel 'close' -Sx @{ position = 'absolute'; right = 8; top = 8; color = 'grey.500' } -Content (New-MUIIcon -Icon 'Close') -OnClick {
            Set-MUIComponent -Id 'dialogTitleEx1' -Properties @{ open = $false }
        }
        New-MUIDialogContent -Dividers -Content {
            New-MUITypography -GutterBottom -Content 'Cras mattis consectetur purus sit amet fermentum. Cras justo odio, dapibus ac facilisis in, egestas eget quam.'
            New-MUITypography -GutterBottom -Content 'Praesent commodo cursus magna, vel scelerisque nisl consectetur et.'
        }
    }
}`,
            },
        ],
    },
    Divider: {
        category: 'Data display',
        synopsis: 'Creates a Material UI divider, a thin line that groups content in lists and layouts.',
        description: 'A divider separates content into clear groups. Use -Variant inset or middle to indent it, -Orientation vertical with -FlexItem inside a flex container, and -Content to place text or a chip in the middle of the line, aligned with -TextAlign. Inside a List, set -Component li so the markup stays valid.',
        examples: [
            {
                title: 'List dividers',
                description: 'The full-width, inset and middle variants between list items.',
                code: `New-MUIList -AriaLabel 'mailbox folders' -Sx @{ maxWidth = 360; border = 1; borderColor = 'divider'; borderRadius = 2 } -Content {
    New-MUIListItem -Content (New-MUIListItemText -Primary 'Full width variant below')
    New-MUIDivider -Component li
    New-MUIListItem -Content (New-MUIListItemText -Primary 'Inset variant below')
    New-MUIDivider -Component li -Variant inset
    New-MUIListItem -Content (New-MUIListItemText -Primary 'Middle variant below')
    New-MUIDivider -Component li -Variant middle
    New-MUIListItem -Content (New-MUIListItemText -Primary 'List item')
}`,
            },
            {
                title: 'Dividers with text',
                description: 'Text and a chip in the middle of the line, with different alignments.',
                code: `New-MUIStack -Spacing 2 -Content {
    New-MUITypography -Content 'Cras mattis consectetur purus sit amet fermentum.'
    New-MUIDivider -Content 'CENTER'
    New-MUITypography -Content 'Aenean lacinia bibendum nulla sed consectetur.'
    New-MUIDivider -TextAlign left -Content 'LEFT'
    New-MUITypography -Content 'Duis mollis, est non commodo luctus, nisi erat porttitor ligula.'
    New-MUIDivider -TextAlign right -Content 'RIGHT'
    New-MUITypography -Content 'Maecenas sed diam eget risus varius blandit sit amet non magna.'
    New-MUIDivider -Content (New-MUIChip -Label 'Chip' -Size small)
}`,
            },
            {
                title: 'Vertical divider',
                description: 'A vertical divider between groups of icons in a flex container.',
                code: `New-MUIBox -Sx @{ display = 'inline-flex'; alignItems = 'center'; border = 1; borderColor = 'divider'; borderRadius = 1; color = 'text.secondary'; '& svg' = @{ m = 1 } } -Content {
    New-MUIIcon -Icon 'FormatAlignLeft'
    New-MUIIcon -Icon 'FormatAlignCenter'
    New-MUIIcon -Icon 'FormatAlignRight'
    New-MUIDivider -Orientation vertical -Variant middle -FlexItem
    New-MUIIcon -Icon 'FormatBold'
}`,
            },
        ],
    },
    Drawer: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI drawer, a panel that slides in from the edge of the screen.',
        description: 'Navigation drawers give access to destinations and app functionality. A temporary drawer (the default -Variant) starts closed: give it an -Id, open it from the server with Set-MUIComponent and @{ open = $true }, and it closes itself on a backdrop click or Escape. Use -Anchor to choose the edge (left, right, top or bottom), -OnClose to run code on the server when it closes, and -Variant permanent or persistent for a drawer that stays on the screen.',
        examples: [
            {
                title: 'Temporary drawer',
                description: 'A navigation list in a drawer; clicking an item closes the drawer.',
                code: `New-MUIBox -Content {
    New-MUIButton -Variant outlined -Content 'Open drawer' -OnClick {
        Set-MUIComponent -Id 'drawerEx1' -Properties @{ open = $true }
    }
    New-MUIDrawer -Id 'drawerEx1' -Content {
        New-MUIBox -Sx @{ width = 250 } -Role presentation -Content {
            $items = [ordered]@{ 'Inbox' = 'Inbox'; 'Starred' = 'Star'; 'Send email' = 'Send'; 'Drafts' = 'Drafts' }
            New-MUIList -Content {
                foreach ($text in $items.Keys) {
                    New-MUIListItem -DisablePadding -Content {
                        New-MUIListItemButton -OnClick {
                            Set-MUIComponent -Id 'drawerEx1' -Properties @{ open = $false }
                        } -Content {
                            New-MUIListItemIcon -Content (New-MUIIcon -Icon $items[$text])
                            New-MUIListItemText -Primary $text
                        }
                    }
                }
            }
            New-MUIDivider
            New-MUIList -Content {
                foreach ($text in 'All mail', 'Trash', 'Spam') {
                    New-MUIListItem -DisablePadding -Content {
                        New-MUIListItemButton -Content (New-MUIListItemText -Primary $text)
                    }
                }
            }
        }
    }
}`,
            },
            {
                title: 'Anchors',
                description: 'Drawers that slide in from the right and from the bottom; the right one notifies the server when it closes.',
                code: `New-MUIStack -Direction row -Spacing 1 -Content {
    New-MUIButton -Content 'Right' -OnClick {
        Set-MUIComponent -Id 'drawerEx2Right' -Properties @{ open = $true }
    }
    New-MUIButton -Content 'Bottom' -OnClick {
        Set-MUIComponent -Id 'drawerEx2Bottom' -Properties @{ open = $true }
    }
    New-MUIDrawer -Id 'drawerEx2Right' -Anchor right -OnClose {
        Show-MUISnackbar -Message 'The settings drawer was closed.'
    } -Content {
        New-MUIStack -Sx @{ width = 300; p = 2 } -Content {
            New-MUITypography -Variant h6 -GutterBottom -Content 'Settings'
            New-MUIFormControlLabel -Label 'Dark mode' -Control (New-MUISwitch)
            New-MUIFormControlLabel -Label 'Notifications' -Control (New-MUISwitch -DefaultChecked)
        }
    }
    New-MUIDrawer -Id 'drawerEx2Bottom' -Anchor bottom -Content {
        New-MUIBox -Sx @{ p = 3 } -Content {
            New-MUITypography -Content 'A bottom drawer slides up from the bottom of the screen.'
        }
    }
}`,
            },
            {
                title: 'Permanent drawer',
                description: 'A drawer that is always visible beside the main content, positioned inside its container.',
                code: `New-MUIBox -Sx @{ display = 'flex'; height = 300; border = 1; borderColor = 'divider'; overflow = 'hidden' } -Content {
    New-MUIDrawer -Variant permanent -Sx @{ width = 200; flexShrink = 0; '& .MuiDrawer-paper' = @{ width = 200; position = 'relative' } } -Content {
        New-MUIList -Content {
            foreach ($text in 'Dashboard', 'Jobs', 'Schedules', 'Settings') {
                New-MUIListItem -DisablePadding -Content {
                    New-MUIListItemButton -Content (New-MUIListItemText -Primary $text)
                }
            }
        }
    }
    New-MUIBox -Component main -Sx @{ flexGrow = 1; p = 3 } -Content {
        New-MUITypography -Variant h6 -GutterBottom -Content 'Content'
        New-MUITypography -Content 'A permanent drawer is always visible and sits beside the main content.'
    }
}`,
            },
        ],
    },
    Fab: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI floating action button for the primary action of a screen.',
        description: 'A floating action button (FAB) performs the main action of a screen. Put an icon in -Content, use -Color and -Size to style it, and -Variant extended to show a label next to the icon. Always set -AriaLabel on a FAB that only shows an icon, and use -OnClick to run code on the server.',
        examples: [
            {
                title: 'Basic FAB',
                description: 'Circular buttons with icons, an extended button with a label and a disabled button.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUIFab -Color primary -AriaLabel 'add' -Content (New-MUIIcon -Icon 'Add')
    New-MUIFab -Color secondary -AriaLabel 'edit' -Content (New-MUIIcon -Icon 'Edit')
    New-MUIFab -Variant extended -Content {
        New-MUIIcon -Icon 'Navigation' -Sx @{ mr = 1 }
        'Navigate'
    }
    New-MUIFab -Disabled -AriaLabel 'like' -Content (New-MUIIcon -Icon 'Favorite')
}`,
            },
            {
                title: 'Sizes',
                description: 'The small, medium and large sizes, and a small extended button.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
    New-MUIFab -Size small -Color secondary -AriaLabel 'add' -Content (New-MUIIcon -Icon 'Add')
    New-MUIFab -Size medium -Color secondary -AriaLabel 'add' -Content (New-MUIIcon -Icon 'Add')
    New-MUIFab -Color secondary -AriaLabel 'add' -Content (New-MUIIcon -Icon 'Add')
    New-MUIFab -Variant extended -Size small -Color primary -Content 'Extended small'
}`,
            },
            {
                title: 'Positioned FAB',
                description: 'A FAB in the bottom-right corner of a panel that adds a chip on the server each time it is clicked.',
                code: `New-MUIBox -Sx @{ position = 'relative'; height = 200; border = 1; borderColor = 'divider'; borderRadius = 1; p = 2 } -Content {
    New-MUIStack -Id 'fabEx3Items' -Direction row -Spacing 1 -UseFlexGap -Sx @{ flexWrap = 'wrap' }
    New-MUIFab -Color primary -AriaLabel 'add tag' -Sx @{ position = 'absolute'; bottom = 16; right = 16 } -OnClick {
        $tag = 'Tag ' + (Get-Random -Minimum 1 -Maximum 100)
        Add-MUIComponent -ParentId 'fabEx3Items' -Content (New-MUIChip -Label $tag -Color primary -Variant outlined)
    } -Content (New-MUIIcon -Icon 'Add')
}`,
            },
        ],
    },
    Fade: {
        category: 'Transitions',
        synopsis: 'Creates a Material UI fade transition that fades its content in and out.',
        description: 'Fade animates the opacity of its child from transparent to opaque. Set the -In switch to show the content and toggle it from the server with Set-MUIComponent and @{ in = $true }; -Timeout sets the duration in milliseconds, either as one number or as @{ enter = ...; exit = ... }. The child must be a single component, such as a Paper or a Box.',
        examples: [
            {
                title: 'Fade with a switch',
                description: 'A switch that fades a paper in and out from the server.',
                code: `New-MUIBox -Sx @{ height = 180 } -Content {
    New-MUIFormControlLabel -Label 'Show' -Control (New-MUISwitch -OnChange {
        Set-MUIComponent -Id 'fadeEx1' -Properties @{ in = $EventData }
    })
    New-MUIFade -Id 'fadeEx1' -Content (
        New-MUIPaper -Elevation 4 -Sx @{ m = 1; width = 100; height = 100; display = 'flex'; alignItems = 'center'; justifyContent = 'center' } -Content (New-MUIIcon -Icon 'Star' -Color warning -FontSize large)
    )
}`,
            },
            {
                title: 'Custom timeout',
                description: 'A message that is visible at first, fades in slowly and fades out quickly.',
                code: `New-MUIStack -Spacing 2 -Sx @{ alignItems = 'flex-start' } -Content {
    New-MUIButton -Variant outlined -Content 'Toggle message' -OnClick {
        $visible = Get-MUIComponent -Id 'fadeEx2' -Property in
        Set-MUIComponent -Id 'fadeEx2' -Properties @{ in = -not $visible }
    }
    New-MUIFade -Id 'fadeEx2' -In -Timeout @{ enter = 2000; exit = 500 } -Content (
        New-MUIAlert -Severity info -Content 'Fades in slowly and out quickly.'
    )
}`,
            },
        ],
    },
    FilledInput: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI filled input, the input of a filled text field without its label.',
        description: 'FilledInput is the input used by a TextField with -Variant filled. Use it directly when you build the field yourself, inside a FormControl -Variant filled with an InputLabel and a FormHelperText. Use -StartAdornment and -EndAdornment for InputAdornments, -Multiline with -Rows for longer text, and -HiddenLabel or -DisableUnderline to change its look; the client tracks the value, so the server can read it with Get-MUIComponent.',
        examples: [
            {
                title: 'Filled input with a label',
                description: 'A filled amount field with a start adornment; the button reads the value on the server.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
    New-MUIFormControl -Variant filled -Sx @{ width = '25ch' } -Content {
        New-MUIInputLabel -Props @{ htmlFor = 'filledInputEx1' } -Content 'Amount'
        New-MUIFilledInput -Id 'filledInputEx1' -Type number -Value '' -StartAdornment (New-MUIInputAdornment -Position start -Content '$')
    }
    New-MUIButton -Variant contained -Content 'Pay' -OnClick {
        $amount = Get-MUIComponent -Id 'filledInputEx1' -Property value
        Show-MUISnackbar -Message "Paying $amount dollars." -Severity success
    }
}`,
            },
            {
                title: 'Hidden label, no underline and multiline',
                description: 'Filled inputs without a label, without the underline and with several rows.',
                code: `New-MUIStack -Spacing 2 -Sx @{ maxWidth = 400 } -Content {
    New-MUIFilledInput -HiddenLabel -Placeholder 'Hidden label' -InputProps @{ 'aria-label' = 'hidden label' }
    New-MUIFilledInput -DisableUnderline -Placeholder 'No underline' -InputProps @{ 'aria-label' = 'no underline' }
    New-MUIFilledInput -Multiline -Rows 4 -Placeholder 'Write a comment' -InputProps @{ 'aria-label' = 'comment' }
}`,
            },
        ],
    },
    FormControl: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI form control that shares the filled, focused, error and required state with its inputs.',
        description: 'FormControl groups an input with its InputLabel, FormLabel and FormHelperText so they share the same state. Set -Variant to match the input (standard for Input, filled for FilledInput, outlined for OutlinedInput), and set -Error, -Disabled or -Required once on the control rather than on each part. Use -FullWidth, -Margin and -Size to fit it into a layout.',
        examples: [
            {
                title: 'Input with helper text',
                description: 'A label, an input and a helper text that the input references for assistive technology.',
                code: `New-MUIFormControl -Sx @{ width = 300 } -Content {
    New-MUIInputLabel -Props @{ htmlFor = 'formControlEx1Email' } -Content 'Email address'
    New-MUIInput -Id 'formControlEx1Email' -AriaDescribedby 'formControlEx1Helper'
    New-MUIFormHelperText -Id 'formControlEx1Helper' -Content 'We will never share your email.'
}`,
            },
            {
                title: 'Variants',
                description: 'Standard, filled and outlined form controls, each with the matching input.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUIFormControl -Variant standard -Content {
        New-MUIInputLabel -Props @{ htmlFor = 'formControlEx2Standard' } -Content 'Standard'
        New-MUIInput -Id 'formControlEx2Standard'
    }
    New-MUIFormControl -Variant filled -Content {
        New-MUIInputLabel -Props @{ htmlFor = 'formControlEx2Filled' } -Content 'Filled'
        New-MUIFilledInput -Id 'formControlEx2Filled'
    }
    New-MUIFormControl -Variant outlined -Content {
        New-MUIInputLabel -Props @{ htmlFor = 'formControlEx2Outlined' } -Content 'Outlined'
        New-MUIOutlinedInput -Id 'formControlEx2Outlined' -Label 'Outlined'
    }
}`,
            },
            {
                title: 'Show an error',
                description: 'A quiz that the server checks; it sets the error state of the whole control and updates the helper text.',
                code: `New-MUIFormControl -Id 'formControlEx3' -Variant standard -Sx @{ m = 3 } -Content {
    New-MUIFormLabel -Id 'formControlEx3Label' -Content 'Pop quiz: Material UI is...'
    New-MUIRadioGroup -Id 'formControlEx3Answer' -Name 'quiz' -Value '' -Props @{ 'aria-labelledby' = 'formControlEx3Label' } -Content {
        New-MUIFormControlLabel -Value 'best' -Control (New-MUIRadio) -Label 'The best!'
        New-MUIFormControlLabel -Value 'worst' -Control (New-MUIRadio) -Label 'The worst.'
    }
    New-MUIFormHelperText -Id 'formControlEx3Helper' -Content 'Choose wisely'
    New-MUIButton -Variant outlined -Sx @{ mt = 1 } -Content 'Check answer' -OnClick {
        $answer = Get-MUIComponent -Id 'formControlEx3Answer' -Property value
        if ($answer -eq 'best') {
            Set-MUIComponent -Id 'formControlEx3' -Properties @{ error = $false }
            Set-MUIComponent -Id 'formControlEx3Helper' -Content 'You got it!'
        }
        elseif ($answer -eq 'worst') {
            Set-MUIComponent -Id 'formControlEx3' -Properties @{ error = $true }
            Set-MUIComponent -Id 'formControlEx3Helper' -Content 'Sorry, wrong answer!'
        }
        else {
            Set-MUIComponent -Id 'formControlEx3' -Properties @{ error = $true }
            Set-MUIComponent -Id 'formControlEx3Helper' -Content 'Please select an option.'
        }
    }
}`,
            },
        ],
    },
    FormControlLabel: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI form control label that pairs a checkbox, radio button or switch with a clickable label.',
        description: 'FormControlLabel shows the control passed in -Control (a Checkbox, Radio or Switch) next to the text or component in -Label, so a click on the label toggles the control. Use -LabelPlacement to put the label at the start, top or bottom, and -Disabled or -Required to change its state. Inside a RadioGroup, set -Value on each label to the value of its radio button.',
        examples: [
            {
                title: 'Checkbox labels',
                description: 'Checked, required and disabled checkboxes with labels.',
                code: `New-MUIFormGroup -Content {
    New-MUIFormControlLabel -Control (New-MUICheckbox -DefaultChecked) -Label 'Label'
    New-MUIFormControlLabel -Required -Control (New-MUICheckbox) -Label 'Required'
    New-MUIFormControlLabel -Disabled -Control (New-MUICheckbox) -Label 'Disabled'
}`,
            },
            {
                title: 'Label placement',
                description: 'Radio buttons with the label below, above, before and after the control.',
                code: `New-MUIRadioGroup -Row -Name 'position' -DefaultValue 'top' -AriaLabel 'label position' -Content {
    New-MUIFormControlLabel -Value 'bottom' -Control (New-MUIRadio) -Label 'Bottom' -LabelPlacement bottom
    New-MUIFormControlLabel -Value 'top' -Control (New-MUIRadio) -Label 'Top' -LabelPlacement top
    New-MUIFormControlLabel -Value 'start' -Control (New-MUIRadio) -Label 'Start' -LabelPlacement start
    New-MUIFormControlLabel -Value 'end' -Control (New-MUIRadio) -Label 'End' -LabelPlacement end
}`,
            },
            {
                title: 'Switch with a server event',
                description: 'A labeled switch that runs a script on the server when it is toggled.',
                code: `New-MUIFormControlLabel -Label 'Email notifications' -Control (New-MUISwitch -OnChange {
    if ($EventData) {
        Show-MUISnackbar -Message 'Notifications are on.' -Severity success
    }
    else {
        Show-MUISnackbar -Message 'Notifications are off.'
    }
})`,
            },
        ],
    },
    FormGroup: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI form group that lays out a set of checkboxes or switches.',
        description: 'FormGroup is a simple wrapper that stacks selection controls, usually FormControlLabels, in a column; add -Row to line them up horizontally. Put it in a FormControl -Component fieldset with a FormLabel -Component legend to give the group a title and a shared helper text.',
        examples: [
            {
                title: 'Checkbox group',
                description: 'A titled group of checkboxes; Save reads which ones are checked on the server.',
                code: `New-MUIFormControl -Component fieldset -Variant standard -Content {
    New-MUIFormLabel -Component legend -Content 'Assign responsibility'
    New-MUIFormGroup -Content {
        New-MUIFormControlLabel -Label 'Gilad Gray' -Control (New-MUICheckbox -Id 'formGroupEx1Gilad' -Checked)
        New-MUIFormControlLabel -Label 'Jason Killian' -Control (New-MUICheckbox -Id 'formGroupEx1Jason')
        New-MUIFormControlLabel -Label 'Antoine Llorca' -Control (New-MUICheckbox -Id 'formGroupEx1Antoine' -Checked)
    }
    New-MUIFormHelperText -Content 'Be careful'
    New-MUIButton -Variant outlined -Sx @{ mt = 1 } -Content 'Save' -OnClick {
        $names = foreach ($name in 'Gilad', 'Jason', 'Antoine') {
            if (Get-MUIComponent -Id ('formGroupEx1' + $name) -Property checked) { $name }
        }
        Show-MUISnackbar -Message ('Assigned to: ' + ($names -join ', '))
    }
}`,
            },
            {
                title: 'Row of switches',
                description: 'Switches lined up horizontally with -Row.',
                code: `New-MUIFormGroup -Row -Content {
    New-MUIFormControlLabel -Label 'Wi-Fi' -Control (New-MUISwitch -DefaultChecked)
    New-MUIFormControlLabel -Label 'Bluetooth' -Control (New-MUISwitch)
    New-MUIFormControlLabel -Label 'Airplane mode' -Disabled -Control (New-MUISwitch)
}`,
            },
        ],
    },
    FormHelperText: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI form helper text that gives context or an error message for a form field.',
        description: 'FormHelperText shows a hint or a validation message below an input. Inside a FormControl it takes the error, disabled and variant state from the control; on its own, use -Error, -Disabled and -Variant. Give it an -Id and pass that Id to the -AriaDescribedby parameter of the input so screen readers announce it.',
        examples: [
            {
                title: 'Validation message',
                description: 'The server validates the port on every change and updates the error state and the helper text.',
                code: `New-MUIFormControl -Id 'formHelperTextEx1' -Variant standard -Sx @{ width = 250 } -Content {
    New-MUIInputLabel -Props @{ htmlFor = 'formHelperTextEx1Port' } -Content 'Port'
    New-MUIInput -Id 'formHelperTextEx1Port' -AriaDescribedby 'formHelperTextEx1Text' -OnChange {
        if ($EventData -match '^[0-9]{1,5}$' -and [int]$EventData -le 65535) {
            Set-MUIComponent -Id 'formHelperTextEx1' -Properties @{ error = $false }
            Set-MUIComponent -Id 'formHelperTextEx1Text' -Content 'A valid port number.'
        }
        else {
            Set-MUIComponent -Id 'formHelperTextEx1' -Properties @{ error = $true }
            Set-MUIComponent -Id 'formHelperTextEx1Text' -Content 'Enter a number between 0 and 65535.'
        }
    }
    New-MUIFormHelperText -Id 'formHelperTextEx1Text' -Content 'The port the service listens on.'
}`,
            },
            {
                title: 'States',
                description: 'Helper texts outside a form control, in the default, error, disabled and outlined styles.',
                code: `New-MUIStack -Spacing 1 -Content {
    New-MUIFormHelperText -Content 'Default helper text'
    New-MUIFormHelperText -Error -Content 'Error helper text'
    New-MUIFormHelperText -Disabled -Content 'Disabled helper text'
    New-MUIFormHelperText -Variant outlined -Content 'The outlined variant adds side margins'
}`,
            },
        ],
    },
    FormLabel: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI form label, the title of a group of form controls.',
        description: 'FormLabel labels a group of controls such as a RadioGroup or a FormGroup of checkboxes. Inside a FormControl it follows the focused, error, disabled and required state of the control; use -Focused, -Error, -Disabled, -Required and -Color to set them directly. Give it an -Id and reference it from the group so assistive technology reads the label.',
        examples: [
            {
                title: 'Radio group label',
                description: 'A label for a radio group; the server shows the selected value.',
                code: `New-MUIFormControl -Content {
    New-MUIFormLabel -Id 'formLabelEx1' -Content 'Gender'
    New-MUIRadioGroup -Name 'gender' -Value 'female' -Props @{ 'aria-labelledby' = 'formLabelEx1' } -OnChange {
        Show-MUISnackbar -Message "Selected: $EventData"
    } -Content {
        New-MUIFormControlLabel -Value 'female' -Control (New-MUIRadio) -Label 'Female'
        New-MUIFormControlLabel -Value 'male' -Control (New-MUIRadio) -Label 'Male'
        New-MUIFormControlLabel -Value 'other' -Control (New-MUIRadio) -Label 'Other'
    }
}`,
            },
            {
                title: 'States',
                description: 'Form labels in the focused, required, error and disabled states.',
                code: `New-MUIStack -Spacing 1 -Content {
    New-MUIFormLabel -Content 'Default'
    New-MUIFormLabel -Focused -Content 'Focused'
    New-MUIFormLabel -Focused -Color secondary -Content 'Focused with the secondary color'
    New-MUIFormLabel -Required -Content 'Required'
    New-MUIFormLabel -Error -Content 'Error'
    New-MUIFormLabel -Disabled -Content 'Disabled'
}`,
            },
        ],
    },
    GlobalStyles: {
        category: 'Utils',
        synopsis: 'Creates a Material UI global styles component that adds CSS rules to the page.',
        description: 'GlobalStyles injects CSS rules into the whole document, wherever it is placed in the layout. Pass the rules to -Styles as a hashtable of selectors and camelCase properties, or as a New-MUIFunction that receives the theme. Because the rules apply to the whole page, scope the selectors with a class name that you set with -ClassName on the components to style.',
        examples: [
            {
                title: 'Scoped global styles',
                description: 'Styles every h1 element inside the box that has the global-styles-ex1 class.',
                code: `New-MUIBox -ClassName 'global-styles-ex1' -Content {
    New-MUIGlobalStyles -Styles @{
        '.global-styles-ex1 h1' = @{ color = 'grey'; fontStyle = 'italic'; fontSize = '2rem' }
    }
    New-MUIElement -Tag h1 -Content 'Grey italic heading'
}`,
            },
            {
                title: 'Styles from the theme',
                description: 'A function that reads colors and the border radius from the theme to style inline code.',
                code: `New-MUIBox -ClassName 'global-styles-ex2' -Content {
    New-MUIGlobalStyles -Styles (New-MUIFunction -Script '(theme) => ({ ".global-styles-ex2 code": { color: theme.palette.secondary.main, backgroundColor: theme.palette.action.hover, padding: "2px 4px", borderRadius: theme.shape.borderRadius } })')
    New-MUITypography -Content {
        'Run '
        New-MUIElement -Tag code -Content 'Get-Process'
        ' to list the running processes.'
    }
}`,
            },
        ],
    },
    Grid: {
        category: 'Layout',
        synopsis: 'Creates a Material UI grid, a responsive layout grid that adapts to the screen size.',
        description: 'Grid is the Material UI 9 layout grid (formerly Grid2), built on CSS flexbox with 12 columns by default. Set -Container on the parent and -Spacing for the gaps, then give each child Grid a -Size: a number of columns, grow, auto, or a hashtable of breakpoints such as @{ xs = 12; md = 6 }. Use -Offset to push an item to the right, -Columns to change the number of columns, and -RowSpacing or -ColumnSpacing for different vertical and horizontal gaps.',
        examples: [
            {
                title: 'Basic grid',
                description: 'Items that span 8 and 4 of the 12 columns.',
                code: `New-MUIGrid -Container -Spacing 2 -Content {
    foreach ($size in 8, 4, 4, 8) {
        New-MUIGrid -Size $size -Content (New-MUIPaper -Sx @{ p = 1; textAlign = 'center' } -Content "size=$size")
    }
}`,
            },
            {
                title: 'Responsive sizes',
                description: 'One column on phones, two on small screens and four on medium screens, with a larger gap on wide screens.',
                code: `New-MUIGrid -Container -Spacing @{ xs = 1; md = 3 } -Content {
    foreach ($i in 1..4) {
        New-MUIGrid -Size @{ xs = 12; sm = 6; md = 3 } -Content (New-MUIPaper -Sx @{ p = 2; textAlign = 'center' } -Content "Item $i")
    }
}`,
            },
            {
                title: 'Auto layout and offset',
                description: 'Items that share the remaining space with -Size grow, and an item pushed to the right with -Offset.',
                code: `New-MUIStack -Spacing 2 -Content {
    New-MUIGrid -Container -Spacing 2 -Content {
        New-MUIGrid -Size grow -Content (New-MUIPaper -Sx @{ p = 1; textAlign = 'center' } -Content 'size=grow')
        New-MUIGrid -Size 6 -Content (New-MUIPaper -Sx @{ p = 1; textAlign = 'center' } -Content 'size=6')
        New-MUIGrid -Size grow -Content (New-MUIPaper -Sx @{ p = 1; textAlign = 'center' } -Content 'size=grow')
    }
    New-MUIGrid -Container -Spacing 2 -Content {
        New-MUIGrid -Size 4 -Content (New-MUIPaper -Sx @{ p = 1; textAlign = 'center' } -Content 'size=4')
        New-MUIGrid -Size 4 -Offset 4 -Content (New-MUIPaper -Sx @{ p = 1; textAlign = 'center' } -Content 'size=4 offset=4')
    }
}`,
            },
            {
                title: 'Custom columns and spacing',
                description: 'A 16-column grid with different row and column gaps.',
                code: `New-MUIGrid -Container -Columns 16 -RowSpacing 1 -ColumnSpacing 3 -Content {
    foreach ($i in 1..4) {
        New-MUIGrid -Size 8 -Content (New-MUIPaper -Variant outlined -Sx @{ p = 1; textAlign = 'center' } -Content 'size=8 of 16')
    }
}`,
            },
        ],
    },
    Grow: {
        category: 'Transitions',
        synopsis: 'Creates a Material UI grow transition that expands its content from its center.',
        description: 'Grow expands its child outwards while fading it in, like a menu or a popover. Use the -In switch to show the content, toggle it from the server with Set-MUIComponent and @{ in = $true }, and set -Timeout to a number of milliseconds or to auto for a duration based on the size. Change the origin of the animation with -Style @{ transformOrigin = ... }.',
        examples: [
            {
                title: 'Grow with a switch',
                description: 'Two papers that grow in when the switch is on; the second one grows from its top-left corner and takes longer.',
                code: `New-MUIBox -Sx @{ height = 180 } -Content {
    New-MUIFormControlLabel -Label 'Show' -Control (New-MUISwitch -OnChange {
        Set-MUIComponent -Id 'growEx1First' -Properties @{ in = $EventData }
        Set-MUIComponent -Id 'growEx1Second' -Properties @{ in = $EventData }
    })
    New-MUIStack -Direction row -Spacing 2 -Content {
        New-MUIGrow -Id 'growEx1First' -Content (New-MUIPaper -Elevation 4 -Sx @{ width = 100; height = 100 })
        New-MUIGrow -Id 'growEx1Second' -Style @{ transformOrigin = '0 0 0' } -Timeout 1000 -Content (New-MUIPaper -Elevation 4 -Sx @{ width = 100; height = 100 })
    }
}`,
            },
            {
                title: 'Toggle a card',
                description: 'A button that shows and hides a card with an automatic duration.',
                code: `New-MUIStack -Spacing 2 -Sx @{ alignItems = 'flex-start' } -Content {
    New-MUIButton -Variant contained -Content 'Toggle details' -OnClick {
        $visible = Get-MUIComponent -Id 'growEx2' -Property in
        Set-MUIComponent -Id 'growEx2' -Properties @{ in = -not $visible }
    }
    New-MUIGrow -Id 'growEx2' -Timeout auto -Style @{ transformOrigin = 'top left' } -Content (
        New-MUICard -Sx @{ maxWidth = 300 } -Content (
            New-MUICardContent -Content {
                New-MUITypography -Variant h6 -Content 'Server status'
                New-MUITypography -Color textSecondary -Content 'All services are running.'
            }
        )
    )
}`,
            },
        ],
    },
    FontIcon: {
        category: 'Data display',
        synopsis: 'Creates a Material UI font icon that draws a ligature from an icon font such as Material Icons.',
        description: 'New-MUIFontIcon wraps the Material UI Icon component, which renders an icon from an icon font: -Content is the ligature name, such as add_circle or star. The icon font stylesheet is not loaded by default, so add it to the app, for example with New-MUIApp -Stylesheets and the Google Fonts URL https://fonts.googleapis.com/icon?family=Material+Icons. Use -BaseClassName to choose the font class (material-icons by default, or material-icons-outlined, material-symbols-rounded...), and -Color and -FontSize to style the icon; for SVG icons that need no font, use New-MUIIcon.',
        examples: [
            {
                title: 'Font icons',
                description: 'A ligature from the Material Icons font in different colors and sizes.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
    New-MUIFontIcon -BaseClassName 'material-icons' -Content 'add_circle'
    New-MUIFontIcon -BaseClassName 'material-icons' -Color primary -Content 'add_circle'
    New-MUIFontIcon -BaseClassName 'material-icons' -Color secondary -Content 'add_circle'
    New-MUIFontIcon -BaseClassName 'material-icons' -Color success -Content 'add_circle'
    New-MUIFontIcon -BaseClassName 'material-icons' -FontSize small -Content 'add_circle'
    New-MUIFontIcon -BaseClassName 'material-icons' -FontSize large -Content 'add_circle'
}`,
            },
            {
                title: 'Outlined font',
                description: 'Icons from the outlined font; the app must load the Material+Icons+Outlined stylesheet.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
    New-MUIFontIcon -BaseClassName 'material-icons-outlined' -Content 'star'
    New-MUIFontIcon -BaseClassName 'material-icons-outlined' -Color warning -Content 'lightbulb'
    New-MUIFontIcon -BaseClassName 'material-icons-outlined' -Sx @{ fontSize = 40 } -Content 'cloud'
}`,
            },
        ],
    },
    Icon: {
        category: 'Data display',
        synopsis: 'Creates a Material UI SVG icon from the @mui/icons-material set by name.',
        description: 'New-MUIIcon renders any of the more than 2,000 Material icons by name, such as Home, Delete or Settings, passed to -Icon without a variant suffix. Choose the theme with -Variant (Filled, Outlined, Rounded, TwoTone or Sharp), the color with -Color or -HtmlColor and the size with -FontSize, and set -TitleAccess to give the icon an accessible title. Icons are also the usual value of node parameters such as -StartIcon, -Icon and -ExpandIcon on other components.',
        examples: [
            {
                title: 'Variants',
                description: 'The same icon in the five Material themes.',
                code: `New-MUIStack -Direction row -Spacing 3 -Content {
    foreach ($variant in 'Filled', 'Outlined', 'Rounded', 'TwoTone', 'Sharp') {
        New-MUIStack -Sx @{ alignItems = 'center' } -Content {
            New-MUIIcon -Icon 'DeleteForever' -Variant $variant -FontSize large
            New-MUITypography -Variant caption -Content $variant
        }
    }
}`,
            },
            {
                title: 'Colors',
                description: 'Theme colors with -Color and any CSS color with -HtmlColor.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUIIcon -Icon 'Home'
    New-MUIIcon -Icon 'Home' -Color primary
    New-MUIIcon -Icon 'Home' -Color secondary
    New-MUIIcon -Icon 'Home' -Color success
    New-MUIIcon -Icon 'Home' -Color action
    New-MUIIcon -Icon 'Home' -Color disabled
    New-MUIIcon -Icon 'Home' -HtmlColor '#ff9800'
}`,
            },
            {
                title: 'Sizes',
                description: 'The small, medium and large sizes, and a custom size set with -Sx.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
    New-MUIIcon -Icon 'Star' -FontSize small
    New-MUIIcon -Icon 'Star'
    New-MUIIcon -Icon 'Star' -FontSize large
    New-MUIIcon -Icon 'Star' -Sx @{ fontSize = 40 }
}`,
            },
            {
                title: 'Icons in other components',
                description: 'Icons in a button, in a chip and inline in text, where the icon takes the font size of the text.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
    New-MUIButton -Variant contained -StartIcon (New-MUIIcon -Icon 'Send') -Content 'Send' -OnClick {
        Show-MUISnackbar -Message 'Message sent.' -Severity success
    }
    New-MUIChip -Icon (New-MUIIcon -Icon 'Face') -Label 'With icon'
    New-MUITypography -Variant h6 -Content {
        'Saved to the cloud '
        New-MUIIcon -Icon 'CloudDone' -FontSize inherit -Color success -TitleAccess 'saved'
    }
}`,
            },
        ],
    },
    IconButton: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI icon button, a button that shows only an icon.',
        description: 'Icon buttons are common in app bars and toolbars, and for toggles such as favorites. Put a New-MUIIcon in -Content, always set -AriaLabel, and use -Color, -Size and -Disabled to style it; -Edge start or end removes the padding on the outer side. Handle -OnClick on the server, and set -Loading to show a progress indicator while work runs.',
        examples: [
            {
                title: 'Basic icon buttons',
                description: 'Icon buttons with different colors; the first one runs a script on the server.',
                code: `New-MUIStack -Direction row -Spacing 1 -Content {
    New-MUIIconButton -AriaLabel 'delete' -Content (New-MUIIcon -Icon 'Delete') -OnClick {
        Show-MUISnackbar -Message 'Deleted.'
    }
    New-MUIIconButton -AriaLabel 'delete' -Disabled -Color primary -Content (New-MUIIcon -Icon 'Delete')
    New-MUIIconButton -AriaLabel 'add an alarm' -Color secondary -Content (New-MUIIcon -Icon 'Alarm')
    New-MUIIconButton -AriaLabel 'add to shopping cart' -Color primary -Content (New-MUIIcon -Icon 'AddShoppingCart')
}`,
            },
            {
                title: 'Sizes',
                description: 'Small and large buttons; the icon follows the button size with -FontSize inherit.',
                code: `New-MUIStack -Direction row -Spacing 1 -Sx @{ alignItems = 'center' } -Content {
    New-MUIIconButton -AriaLabel 'delete' -Size small -Content (New-MUIIcon -Icon 'Delete' -FontSize inherit)
    New-MUIIconButton -AriaLabel 'delete' -Size small -Content (New-MUIIcon -Icon 'Delete' -FontSize small)
    New-MUIIconButton -AriaLabel 'delete' -Size large -Content (New-MUIIcon -Icon 'Delete')
    New-MUIIconButton -AriaLabel 'delete' -Size large -Content (New-MUIIcon -Icon 'Delete' -FontSize inherit)
}`,
            },
            {
                title: 'Loading and toggle',
                description: 'A refresh button that shows a progress indicator while the server works, and a favorite button that swaps its icon.',
                code: `New-MUIStack -Direction row -Spacing 1 -Content {
    New-MUIIconButton -Id 'iconButtonEx3Refresh' -AriaLabel 'refresh' -Color primary -Content (New-MUIIcon -Icon 'Refresh') -OnClick {
        Set-MUIComponent -Id 'iconButtonEx3Refresh' -Properties @{ loading = $true }
        Start-Sleep -Seconds 2
        Set-MUIComponent -Id 'iconButtonEx3Refresh' -Properties @{ loading = $false }
        Show-MUISnackbar -Message 'Data refreshed.' -Severity success
    }
    New-MUIIconButton -Id 'iconButtonEx3Favorite' -AriaLabel 'favorite' -Content (New-MUIIcon -Icon 'FavoriteBorder') -OnClick {
        if ((Get-MUIComponent -Id 'iconButtonEx3Favorite' -Property color) -eq 'error') {
            Set-MUIComponent -Id 'iconButtonEx3Favorite' -Properties @{ color = 'default' } -Content (New-MUIIcon -Icon 'FavoriteBorder')
        }
        else {
            Set-MUIComponent -Id 'iconButtonEx3Favorite' -Properties @{ color = 'error' } -Content (New-MUIIcon -Icon 'Favorite')
        }
    }
}`,
            },
        ],
    },
    ImageList: {
        category: 'Layout',
        synopsis: 'Creates a Material UI image list that displays a collection of images in an organized grid.',
        description: 'An image list lays out ImageListItems, each holding an img element (New-MUIElement -Tag img) and optionally an ImageListItemBar. Set the number of columns with -Cols, the row height in pixels with -RowHeight and the space between the items with -Gap. Use -Variant to choose the layout: standard, quilted (items that span several cells), woven, or masonry (items keep their natural height).',
        examples: [
            {
                title: 'Standard image list',
                description: 'Nine images in three columns of a fixed height, in a scrolling container.',
                code: `New-MUIImageList -Cols 3 -RowHeight 164 -Sx @{ width = 500; height = 450 } -Content {
    foreach ($name in 'breakfast', 'burgers', 'camera', 'morning', 'hats', 'honey', 'star', 'bike', 'plant') {
        New-MUIImageListItem -Content (New-MUIElement -Tag img -Attributes @{
            src = "https://mui.com/static/images/image-list/$name.jpg"
            alt = $name
            loading = 'lazy'
        })
    }
}`,
            },
            {
                title: 'Masonry image list',
                description: 'Images that keep their natural height and fill the columns one after the other.',
                code: `New-MUIBox -Sx @{ width = 500; height = 450; overflowY = 'scroll' } -Content {
    New-MUIImageList -Variant masonry -Cols 3 -Gap 8 -Content {
        foreach ($name in 'bike', 'breakfast', 'camera', 'olive', 'honey', 'mushroom', 'plant', 'star', 'vegetables', 'burgers') {
            New-MUIImageListItem -Content (New-MUIElement -Tag img -Attributes @{
                src = "https://mui.com/static/images/image-list/$name.jpg"
                alt = $name
                loading = 'lazy'
            })
        }
    }
}`,
            },
            {
                title: 'Image list with title bars',
                description: 'Each image has a bar with a title and a subtitle over its bottom edge.',
                code: `New-MUIImageList -Cols 2 -Gap 4 -Sx @{ width = 500 } -Content {
    $photos = [ordered]@{ 'Breakfast' = 'breakfast'; 'Burger' = 'burgers'; 'Camera' = 'camera'; 'Hats' = 'hats' }
    foreach ($title in $photos.Keys) {
        New-MUIImageListItem -Content {
            New-MUIElement -Tag img -Attributes @{ src = 'https://mui.com/static/images/image-list/' + $photos[$title] + '.jpg'; alt = $title; loading = 'lazy' }
            New-MUIImageListItemBar -Title $title -Subtitle 'Material UI sample'
        }
    }
}`,
            },
        ],
    },
    ImageListItem: {
        category: 'Layout',
        synopsis: 'Creates a Material UI image list item, one cell of an image list.',
        description: 'ImageListItem holds an img element and an optional ImageListItemBar inside an ImageList. In the quilted and standard layouts, use -Cols and -Rows to make an item span several columns or rows.',
        examples: [
            {
                title: 'Quilted items',
                description: 'Items that span one or two columns and rows of a quilted image list.',
                code: `New-MUIImageList -Variant quilted -Cols 4 -RowHeight 121 -Sx @{ width = 500 } -Content {
    $items = @(
        @{ name = 'breakfast'; rows = 2; cols = 2 }
        @{ name = 'burgers'; rows = 1; cols = 1 }
        @{ name = 'camera'; rows = 1; cols = 1 }
        @{ name = 'morning'; rows = 1; cols = 2 }
        @{ name = 'hats'; rows = 1; cols = 2 }
        @{ name = 'honey'; rows = 2; cols = 2 }
        @{ name = 'vegetables'; rows = 1; cols = 1 }
        @{ name = 'plant'; rows = 1; cols = 1 }
    )
    foreach ($item in $items) {
        New-MUIImageListItem -Cols $item.cols -Rows $item.rows -Content (New-MUIElement -Tag img -Attributes @{
            src = 'https://mui.com/static/images/image-list/' + $item.name + '.jpg'
            alt = $item.name
            loading = 'lazy'
        })
    }
}`,
            },
        ],
    },
    ImageListItemBar: {
        category: 'Layout',
        synopsis: 'Creates a Material UI image list item bar that shows a title, a subtitle and an action over or below an image.',
        description: 'ImageListItemBar adds a caption to an ImageListItem. Set -Title and -Subtitle (text or components), put an IconButton in -ActionIcon and choose its side with -ActionPosition. -Position places the bar at the bottom of the image (the default), at the top, or below the image.',
        examples: [
            {
                title: 'Bars below the images',
                description: 'Titles and subtitles shown under each image instead of over it.',
                code: `New-MUIImageList -Cols 3 -Gap 8 -Sx @{ width = 500 } -Content {
    foreach ($name in 'breakfast', 'burgers', 'camera') {
        New-MUIImageListItem -Content {
            New-MUIElement -Tag img -Attributes @{ src = "https://mui.com/static/images/image-list/$name.jpg"; alt = $name; loading = 'lazy' }
            New-MUIImageListItemBar -Position below -Title $name -Subtitle 'Material UI sample'
        }
    }
}`,
            },
            {
                title: 'Top bars with actions',
                description: 'Bars at the top of the images with a star button on the left that runs a script on the server.',
                code: `New-MUIImageList -Cols 2 -RowHeight 200 -Gap 4 -Sx @{ width = 500 } -Content {
    New-MUIImageListItem -Content {
        New-MUIElement -Tag img -Attributes @{ src = 'https://mui.com/static/images/image-list/honey.jpg'; alt = 'Honey' }
        New-MUIImageListItemBar -Title 'Honey' -Position top -ActionPosition left -Sx @{ background = 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%)' } -ActionIcon (
            New-MUIIconButton -AriaLabel 'star Honey' -Sx @{ color = 'white' } -Content (New-MUIIcon -Icon 'StarBorder') -OnClick {
                Show-MUISnackbar -Message 'Honey was starred.' -Severity success
            }
        )
    }
    New-MUIImageListItem -Content {
        New-MUIElement -Tag img -Attributes @{ src = 'https://mui.com/static/images/image-list/plant.jpg'; alt = 'Plant' }
        New-MUIImageListItemBar -Title 'Plant' -Position top -ActionPosition left -Sx @{ background = 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%)' } -ActionIcon (
            New-MUIIconButton -AriaLabel 'star Plant' -Sx @{ color = 'white' } -Content (New-MUIIcon -Icon 'StarBorder') -OnClick {
                Show-MUISnackbar -Message 'Plant was starred.' -Severity success
            }
        )
    }
}`,
            },
        ],
    },
    Input: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI input, the underlined input of a standard text field without its label.',
        description: 'Input is the input used by a TextField with -Variant standard; use it directly with an InputLabel and a FormHelperText inside a FormControl when you need control over each part. It supports -Placeholder, -DefaultValue, -Disabled, -Error, -Type and -Multiline, adornments through -StartAdornment and -EndAdornment, and attributes of the input element through -InputProps. The client tracks the value; read it with Get-MUIComponent or handle -OnChange on the server.',
        examples: [
            {
                title: 'Basic inputs',
                description: 'Inputs with a default value, a placeholder, and the disabled and error states.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUIInput -DefaultValue 'Hello world' -InputProps @{ 'aria-label' = 'description' }
    New-MUIInput -Placeholder 'Placeholder' -InputProps @{ 'aria-label' = 'placeholder' }
    New-MUIInput -Disabled -DefaultValue 'Disabled' -InputProps @{ 'aria-label' = 'disabled' }
    New-MUIInput -Error -DefaultValue 'Error' -InputProps @{ 'aria-label' = 'error' }
}`,
            },
            {
                title: 'Read the value',
                description: 'A search input with an icon; the button reads the text on the server.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
    New-MUIInput -Id 'inputEx2' -Value '' -Placeholder 'Search users' -InputProps @{ 'aria-label' = 'search users' } -StartAdornment (
        New-MUIInputAdornment -Position start -Content (New-MUIIcon -Icon 'Search')
    )
    New-MUIButton -Variant contained -Content 'Search' -OnClick {
        $text = Get-MUIComponent -Id 'inputEx2' -Property value
        Show-MUISnackbar -Message "Searching for '$text'..."
    }
}`,
            },
            {
                title: 'Character counter',
                description: 'A multiline input whose -OnChange handler updates a counter on every change.',
                code: `New-MUIFormControl -Variant standard -Sx @{ width = 300 } -Content {
    New-MUIInputLabel -Props @{ htmlFor = 'inputEx3' } -Content 'Bio'
    New-MUIInput -Id 'inputEx3' -Multiline -MaxRows 4 -AriaDescribedby 'inputEx3Count' -OnChange {
        Set-MUIComponent -Id 'inputEx3Count' -Content "$($EventData.Length) / 160"
    }
    New-MUIFormHelperText -Id 'inputEx3Count' -Content '0 / 160'
}`,
            },
        ],
    },
    InputAdornment: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI input adornment that adds a prefix, a suffix or an action to an input.',
        description: 'InputAdornment puts text, an icon or an IconButton at the start or the end of an input. Pass it to the -StartAdornment or -EndAdornment parameter of an Input, FilledInput, OutlinedInput or InputBase, and set -Position to start or end to match. Use -DisablePointerEvents so that clicks go through to the input, or -DisableTypography when the content is already a component.',
        examples: [
            {
                title: 'Units and prefixes',
                description: 'A weight in kilograms and an amount in dollars.',
                code: `New-MUIStack -Spacing 2 -Sx @{ width = 300 } -Content {
    New-MUIFormControl -Variant standard -Content {
        New-MUIInputLabel -Props @{ htmlFor = 'inputAdornmentEx1Weight' } -Content 'Weight'
        New-MUIInput -Id 'inputAdornmentEx1Weight' -EndAdornment (New-MUIInputAdornment -Position end -Content 'kg')
    }
    New-MUIFormControl -Content {
        New-MUIInputLabel -Props @{ htmlFor = 'inputAdornmentEx1Amount' } -Content 'Amount'
        New-MUIOutlinedInput -Id 'inputAdornmentEx1Amount' -Label 'Amount' -StartAdornment (New-MUIInputAdornment -Position start -Content '$')
    }
}`,
            },
            {
                title: 'Password visibility',
                description: 'An icon button in the adornment that shows or hides the password from the server.',
                code: `New-MUIFormControl -Variant outlined -Sx @{ width = 300 } -Content {
    New-MUIInputLabel -Props @{ htmlFor = 'inputAdornmentEx2' } -Content 'Password'
    New-MUIOutlinedInput -Id 'inputAdornmentEx2' -Type password -Label 'Password' -EndAdornment (
        New-MUIInputAdornment -Position end -Content (
            New-MUIIconButton -Id 'inputAdornmentEx2Toggle' -Edge end -AriaLabel 'show password' -Content (New-MUIIcon -Icon 'Visibility') -OnClick {
                if ((Get-MUIComponent -Id 'inputAdornmentEx2' -Property type) -eq 'password') {
                    Set-MUIComponent -Id 'inputAdornmentEx2' -Properties @{ type = 'text' }
                    Set-MUIComponent -Id 'inputAdornmentEx2Toggle' -Properties @{ 'aria-label' = 'hide password' } -Content (New-MUIIcon -Icon 'VisibilityOff')
                }
                else {
                    Set-MUIComponent -Id 'inputAdornmentEx2' -Properties @{ type = 'password' }
                    Set-MUIComponent -Id 'inputAdornmentEx2Toggle' -Properties @{ 'aria-label' = 'show password' } -Content (New-MUIIcon -Icon 'Visibility')
                }
            }
        )
    )
}`,
            },
        ],
    },
    InputBase: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI input base, an unstyled input for building custom inputs.',
        description: 'InputBase is the minimal input that Input, FilledInput and OutlinedInput build on: it has no border, underline or label, which makes it the starting point for custom fields such as a search bar. It accepts the same parameters, including -Placeholder, -Value, -Type, -Multiline, -StartAdornment, -EndAdornment and -InputProps for attributes of the input element. Handle -OnChange or -OnKeyDown on the server, or read the value with Get-MUIComponent.',
        examples: [
            {
                title: 'Custom search bar',
                description: 'An input base in a paper with icon buttons; the search button reads the text on the server.',
                code: `New-MUIPaper -Sx @{ p = '2px 4px'; display = 'flex'; alignItems = 'center'; width = 400 } -Content {
    New-MUIIconButton -Sx @{ p = '10px' } -AriaLabel 'menu' -Content (New-MUIIcon -Icon 'Menu')
    New-MUIInputBase -Id 'inputBaseEx1' -Value '' -Sx @{ ml = 1; flex = 1 } -Placeholder 'Search places' -InputProps @{ 'aria-label' = 'search places' }
    New-MUIIconButton -Sx @{ p = '10px' } -AriaLabel 'search' -Content (New-MUIIcon -Icon 'Search') -OnClick {
        $query = Get-MUIComponent -Id 'inputBaseEx1' -Property value
        Show-MUISnackbar -Message "Searching for '$query'..."
    }
    New-MUIDivider -Orientation vertical -Sx @{ height = 28; m = 0.5 }
    New-MUIIconButton -Color primary -Sx @{ p = '10px' } -AriaLabel 'directions' -Content (New-MUIIcon -Icon 'Directions')
}`,
            },
            {
                title: 'Run on Enter',
                description: 'A command line that adds each command to a log on the server when the user presses Enter.',
                code: `New-MUIStack -Spacing 1 -Content {
    New-MUIInputBase -Id 'inputBaseEx2' -Value '' -Placeholder 'Type a command and press Enter' -InputProps @{ 'aria-label' = 'command' } -Sx @{ px = 1; border = 1; borderColor = 'divider'; borderRadius = 1; fontFamily = 'monospace' } -OnKeyDown {
        if ($EventData.key -eq 'Enter') {
            $command = Get-MUIComponent -Id 'inputBaseEx2' -Property value
            Add-MUIComponent -ParentId 'inputBaseEx2Log' -Content (New-MUITypography -Variant body2 -Sx @{ fontFamily = 'monospace' } -Content "> $command")
            Set-MUIComponent -Id 'inputBaseEx2' -Properties @{ value = '' }
        }
    }
    New-MUIBox -Id 'inputBaseEx2Log'
}`,
            },
        ],
    },
    InputLabel: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI input label, the floating label of a form field.',
        description: 'InputLabel is the label that sits in an input and shrinks above it when the field is focused or filled. Place it in a FormControl with the input so it follows the variant, focus and error state, and link it with -Props @{ htmlFor = ... } or, for a Select, with an -Id that matches the -LabelId of the select. Use -Shrink to keep it above the input, -Variant to match the input style and -Required to add an asterisk.',
        examples: [
            {
                title: 'Label for a select',
                description: 'An outlined select labelled by an input label; the server shows the selected value.',
                code: `New-MUIFormControl -FullWidth -Sx @{ maxWidth = 240 } -Content {
    New-MUIInputLabel -Id 'inputLabelEx1Label' -Content 'Age'
    New-MUISelect -Id 'inputLabelEx1' -LabelId 'inputLabelEx1Label' -Label 'Age' -Value '' -OnChange {
        Show-MUISnackbar -Message "Age set to $EventData."
    } -Content {
        New-MUIMenuItem -Props @{ value = 10 } -Content 'Ten'
        New-MUIMenuItem -Props @{ value = 20 } -Content 'Twenty'
        New-MUIMenuItem -Props @{ value = 30 } -Content 'Thirty'
    }
}`,
            },
            {
                title: 'Shrink and states',
                description: 'A label that always stays above its input, a required filled field and an outlined field in the error state.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUIFormControl -Variant standard -Content {
        New-MUIInputLabel -Shrink -Props @{ htmlFor = 'inputLabelEx2Standard' } -Content 'Always shrunk'
        New-MUIInput -Id 'inputLabelEx2Standard' -Placeholder 'Placeholder'
    }
    New-MUIFormControl -Variant filled -Required -Content {
        New-MUIInputLabel -Props @{ htmlFor = 'inputLabelEx2Filled' } -Content 'Required'
        New-MUIFilledInput -Id 'inputLabelEx2Filled'
    }
    New-MUIFormControl -Variant outlined -Error -Content {
        New-MUIInputLabel -Props @{ htmlFor = 'inputLabelEx2Outlined' } -Content 'Error'
        New-MUIOutlinedInput -Id 'inputLabelEx2Outlined' -Label 'Error'
    }
}`,
            },
        ],
    },
};
