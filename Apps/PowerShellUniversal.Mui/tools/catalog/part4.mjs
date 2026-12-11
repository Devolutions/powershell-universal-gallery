// Documentation for the generated New-MUI* cmdlets: LinearProgress..Select.
export default {
    LinearProgress: {
        category: 'Feedback',
        synopsis: 'Creates a Material UI linear progress bar that shows the progress of an operation.',
        description: 'A linear progress bar is either indeterminate, animating until the work is done, or determinate, showing a -Value between 0 and 100. Use -Variant to choose indeterminate, determinate, buffer or query, -ValueBuffer for the buffer bar and -Color to change the color. Update -Value from the server with Set-MUIComponent while a long task runs.',
        examples: [
            {
                title: 'Indeterminate progress',
                description: 'Indeterminate bars in several colors.',
                code: `New-MUIStack -Spacing 2 -Sx @{ width = '100%' } -Content {
    New-MUILinearProgress
    New-MUILinearProgress -Color secondary
    New-MUILinearProgress -Color success
    New-MUILinearProgress -Color inherit
}`,
            },
            {
                title: 'Determinate progress from the server',
                description: 'The button runs a task on the server that moves the bar forward step by step.',
                code: `New-MUIStack -Spacing 2 -Sx @{ width = '100%' } -Content {
    New-MUILinearProgress -Id 'linearProgressEx2' -Variant determinate -Value 0
    New-MUIButton -Variant contained -Content 'Start' -OnClick {
        foreach ($step in 1..10) {
            Start-Sleep -Milliseconds 300
            Set-MUIComponent -Id 'linearProgressEx2' -Properties @{ value = $step * 10 }
        }
        Show-MUISnackbar -Message 'The task is complete.' -Severity success
    }
}`,
            },
            {
                title: 'Buffer',
                description: 'A buffer bar shows the loaded portion behind the current value.',
                code: `New-MUIBox -Sx @{ width = '100%' } -Content {
    New-MUILinearProgress -Variant buffer -Value 60 -ValueBuffer 80
}`,
            },
            {
                title: 'Progress with a label',
                description: 'Displays the percentage next to a determinate bar.',
                code: `New-MUIBox -Sx @{ display = 'flex'; alignItems = 'center' } -Content {
    New-MUIBox -Sx @{ width = '100%'; mr = 1 } -Content {
        New-MUILinearProgress -Variant determinate -Value 70
    }
    New-MUIBox -Sx @{ minWidth = 35 } -Content {
        New-MUITypography -Variant body2 -Sx @{ color = 'text.secondary' } -Content '70%'
    }
}`,
            },
        ],
    },
    Link: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI link that styles an anchor with the theme colors and typography.',
        description: 'Link renders an anchor built on Typography. Set the destination with -Href, open it in a new tab with -Target, and control the underline with -Underline (none, hover or always). Use -Color and -Variant to match the surrounding text, or -Component button with -OnClick to run a server action that looks like a link.',
        examples: [
            {
                title: 'Basic links',
                description: 'Links that inherit the color or use a different typography variant.',
                code: `New-MUIBox -Sx @{ display = 'flex'; flexWrap = 'wrap'; justifyContent = 'center'; gap = 2 } -Content {
    New-MUILink -Href '#' -Content 'Link'
    New-MUILink -Href '#' -Color inherit -Content 'color="inherit"'
    New-MUILink -Href '#' -Variant body2 -Content 'variant="body2"'
}`,
            },
            {
                title: 'Underline',
                description: 'The three underline styles.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUILink -Href '#' -Underline none -Content 'underline="none"'
    New-MUILink -Href '#' -Underline hover -Content 'underline="hover"'
    New-MUILink -Href '#' -Underline always -Content 'underline="always"'
}`,
            },
            {
                title: 'Button link',
                description: 'A link rendered as a button that runs a script block on the server.',
                code: `New-MUILink -Component button -Variant body2 -OnClick {
    Show-MUISnackbar -Message 'The link button was clicked.' -Severity info
} -Content 'Button link'`,
            },
            {
                title: 'External link',
                description: 'Opens the page in a new tab; the rel attribute is passed through -Props.',
                code: `New-MUILink -Href 'https://mui.com/material-ui/react-link/' -Target '_blank' -Props @{ rel = 'noopener noreferrer' } -Content 'Open the Material UI link documentation'`,
            },
        ],
    },
    List: {
        category: 'Data display',
        synopsis: 'Creates a Material UI list, a continuous vertical group of text or images.',
        description: 'A list contains ListItem components, usually with a ListItemButton, a ListItemIcon or ListItemAvatar and a ListItemText. Use -Dense for compact items, -DisablePadding to remove the vertical padding and -Subheader to add a ListSubheader at the top. Lists can be nested inside a Collapse to build expandable navigation.',
        examples: [
            {
                title: 'Basic list',
                description: 'Clickable mailbox folders with icons, separated by a divider.',
                code: `New-MUIBox -Sx @{ width = '100%'; maxWidth = 360; bgcolor = 'background.paper' } -Content {
    New-MUIList -AriaLabel 'main mailbox folders' -Content {
        New-MUIListItem -DisablePadding -Content {
            New-MUIListItemButton -OnClick { Show-MUISnackbar -Message 'Opening Inbox' } -Content {
                New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Inbox')
                New-MUIListItemText -Primary 'Inbox'
            }
        }
        New-MUIListItem -DisablePadding -Content {
            New-MUIListItemButton -OnClick { Show-MUISnackbar -Message 'Opening Drafts' } -Content {
                New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Drafts')
                New-MUIListItemText -Primary 'Drafts'
            }
        }
    }
    New-MUIDivider
    New-MUIList -AriaLabel 'secondary mailbox folders' -Content {
        New-MUIListItem -DisablePadding -Content {
            New-MUIListItemButton -Content (New-MUIListItemText -Primary 'Trash')
        }
        New-MUIListItem -DisablePadding -Content {
            New-MUIListItemButton -Content (New-MUIListItemText -Primary 'Spam')
        }
    }
}`,
            },
            {
                title: 'Nested list',
                description: 'Clicking Inbox expands or collapses a nested list from the server.',
                code: `New-MUIList -Sx @{ width = '100%'; maxWidth = 360; bgcolor = 'background.paper' } -Subheader (New-MUIListSubheader -Component div -Content 'Nested List Items') -Content {
    New-MUIListItemButton -Content {
        New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Send')
        New-MUIListItemText -Primary 'Sent mail'
    }
    New-MUIListItemButton -Content {
        New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Drafts')
        New-MUIListItemText -Primary 'Drafts'
    }
    New-MUIListItemButton -OnClick {
        $open = Get-MUIComponent -Id 'listEx2Collapse' -Property 'in'
        Set-MUIComponent -Id 'listEx2Collapse' -Properties @{ in = -not $open }
    } -Content {
        New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Inbox')
        New-MUIListItemText -Primary 'Inbox'
    }
    New-MUICollapse -Id 'listEx2Collapse' -In -Timeout 'auto' -UnmountOnExit -Content {
        New-MUIList -Component div -DisablePadding -Content {
            New-MUIListItemButton -Sx @{ pl = 4 } -Content {
                New-MUIListItemIcon -Content (New-MUIIcon -Icon 'StarBorder')
                New-MUIListItemText -Primary 'Starred'
            }
        }
    }
}`,
            },
            {
                title: 'Folder list',
                description: 'Items with avatars and a secondary line of text.',
                code: `New-MUIList -Sx @{ width = '100%'; maxWidth = 360; bgcolor = 'background.paper' } -Content {
    New-MUIListItem -Content {
        New-MUIListItemAvatar -Content (New-MUIAvatar -Content (New-MUIIcon -Icon 'Image'))
        New-MUIListItemText -Primary 'Photos' -Secondary 'Jan 9, 2014'
    }
    New-MUIListItem -Content {
        New-MUIListItemAvatar -Content (New-MUIAvatar -Content (New-MUIIcon -Icon 'Work'))
        New-MUIListItemText -Primary 'Work' -Secondary 'Jan 7, 2014'
    }
    New-MUIListItem -Content {
        New-MUIListItemAvatar -Content (New-MUIAvatar -Content (New-MUIIcon -Icon 'BeachAccess'))
        New-MUIListItemText -Primary 'Vacation' -Secondary 'July 20, 2014'
    }
}`,
            },
            {
                title: 'Dense list with actions',
                description: 'Each delete button removes its own item from the page.',
                code: `New-MUIList -Dense -Sx @{ width = '100%'; maxWidth = 360 } -Content {
    New-MUIListItem -Id 'listEx4Item1' -SecondaryAction (
        New-MUIIconButton -Edge end -AriaLabel 'delete' -OnClick { Remove-MUIComponent -Id 'listEx4Item1' } -Content (New-MUIIcon -Icon 'Delete')
    ) -Content {
        New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Folder')
        New-MUIListItemText -Primary 'Reports'
    }
    New-MUIListItem -Id 'listEx4Item2' -SecondaryAction (
        New-MUIIconButton -Edge end -AriaLabel 'delete' -OnClick { Remove-MUIComponent -Id 'listEx4Item2' } -Content (New-MUIIcon -Icon 'Delete')
    ) -Content {
        New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Folder')
        New-MUIListItemText -Primary 'Invoices'
    }
    New-MUIListItem -Id 'listEx4Item3' -SecondaryAction (
        New-MUIIconButton -Edge end -AriaLabel 'delete' -OnClick { Remove-MUIComponent -Id 'listEx4Item3' } -Content (New-MUIIcon -Icon 'Delete')
    ) -Content {
        New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Folder')
        New-MUIListItemText -Primary 'Archive'
    }
}`,
            },
        ],
    },
    ListItem: {
        category: 'Data display',
        synopsis: 'Creates a Material UI list item, a single row inside a List.',
        description: 'ListItem is a row of a List that usually holds a ListItemIcon or ListItemAvatar and a ListItemText. Use -SecondaryAction to place a button at the end of the row, -AlignItems flex-start for multi-line items and -DisablePadding when the row contains a ListItemButton. -Dense, -Divider and -DisableGutters adjust its spacing.',
        examples: [
            {
                title: 'Secondary action',
                description: 'A delete button at the end of each row runs on the server.',
                code: `New-MUIList -Sx @{ width = '100%'; maxWidth = 360 } -Content {
    New-MUIListItem -SecondaryAction (
        New-MUIIconButton -Edge end -AriaLabel 'delete' -OnClick {
            Show-MUISnackbar -Message 'The project would be deleted.' -Severity warning
        } -Content (New-MUIIcon -Icon 'Delete')
    ) -Content {
        New-MUIListItemAvatar -Content (New-MUIAvatar -Content (New-MUIIcon -Icon 'Folder'))
        New-MUIListItemText -Primary 'Project Apollo' -Secondary 'Updated today'
    }
}`,
            },
            {
                title: 'Align items',
                description: 'Multi-line items aligned to the top and separated by an inset divider.',
                code: `New-MUIList -Sx @{ width = '100%'; maxWidth = 360; bgcolor = 'background.paper' } -Content {
    New-MUIListItem -AlignItems 'flex-start' -Content {
        New-MUIListItemAvatar -Content (New-MUIAvatar -Alt 'Remy Sharp' -Src 'https://mui.com/static/images/avatar/1.jpg')
        New-MUIListItemText -Primary 'Brunch this weekend?' -Secondary 'Ali Connors - I''ll be in your neighborhood doing errands this weekend.'
    }
    New-MUIDivider -Variant inset -Component li
    New-MUIListItem -AlignItems 'flex-start' -Content {
        New-MUIListItemAvatar -Content (New-MUIAvatar -Alt 'Travis Howard' -Src 'https://mui.com/static/images/avatar/2.jpg')
        New-MUIListItemText -Primary 'Summer BBQ' -Secondary 'to Scott, Alex, Jennifer - Wish I could come, but I''m out of town this weekend.'
    }
}`,
            },
        ],
    },
    ListItemAvatar: {
        category: 'Data display',
        synopsis: 'Creates a Material UI list item avatar, a container that aligns an Avatar at the start of a list item.',
        description: 'ListItemAvatar wraps an Avatar placed in -Content so that it lines up with the text of a ListItem. Put it before the ListItemText inside a ListItem or ListItemButton.',
        examples: [
            {
                title: 'Contact list',
                description: 'Image avatars next to the name and status of each person.',
                code: `New-MUIList -Sx @{ width = '100%'; maxWidth = 360 } -Content {
    New-MUIListItem -Content {
        New-MUIListItemAvatar -Content (New-MUIAvatar -Alt 'Remy Sharp' -Src 'https://mui.com/static/images/avatar/1.jpg')
        New-MUIListItemText -Primary 'Remy Sharp' -Secondary 'Online'
    }
    New-MUIListItem -Content {
        New-MUIListItemAvatar -Content (New-MUIAvatar -Alt 'Travis Howard' -Src 'https://mui.com/static/images/avatar/2.jpg')
        New-MUIListItemText -Primary 'Travis Howard' -Secondary 'Away'
    }
    New-MUIListItem -Content {
        New-MUIListItemAvatar -Content (New-MUIAvatar -Alt 'Cindy Baker' -Src 'https://mui.com/static/images/avatar/3.jpg')
        New-MUIListItemText -Primary 'Cindy Baker' -Secondary 'Offline'
    }
}`,
            },
        ],
    },
    ListItemButton: {
        category: 'Data display',
        synopsis: 'Creates a Material UI list item button, a clickable row inside a List.',
        description: 'ListItemButton makes a list row interactive with hover, focus and ripple effects. Handle clicks on the server with -OnClick, highlight the current row with -Selected and turn it off with -Disabled. Render it as a link with -Component a and an href in -Props.',
        examples: [
            {
                title: 'Selected item',
                description: 'Clicking an item marks it as selected from the server.',
                code: `New-MUIList -Component nav -AriaLabel 'main mailbox folders' -Sx @{ width = '100%'; maxWidth = 360 } -Content {
    New-MUIListItemButton -Id 'listItemButtonEx1Inbox' -Selected -OnClick {
        Set-MUIComponent -Id 'listItemButtonEx1Inbox' -Properties @{ selected = $true }
        Set-MUIComponent -Id 'listItemButtonEx1Drafts' -Properties @{ selected = $false }
    } -Content {
        New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Inbox')
        New-MUIListItemText -Primary 'Inbox'
    }
    New-MUIListItemButton -Id 'listItemButtonEx1Drafts' -OnClick {
        Set-MUIComponent -Id 'listItemButtonEx1Inbox' -Properties @{ selected = $false }
        Set-MUIComponent -Id 'listItemButtonEx1Drafts' -Properties @{ selected = $true }
    } -Content {
        New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Drafts')
        New-MUIListItemText -Primary 'Drafts'
    }
}`,
            },
            {
                title: 'Links and disabled items',
                description: 'A row rendered as an anchor and a row that cannot be clicked.',
                code: `New-MUIList -Sx @{ width = '100%'; maxWidth = 360 } -Content {
    New-MUIListItemButton -Component a -Props @{ href = 'https://mui.com/material-ui/react-list/' } -Content {
        New-MUIListItemText -Primary 'Material UI list documentation'
    }
    New-MUIListItemButton -Disabled -Content {
        New-MUIListItemText -Primary 'Disabled item'
    }
}`,
            },
        ],
    },
    ListItemIcon: {
        category: 'Data display',
        synopsis: 'Creates a Material UI list item icon, a container that aligns an icon at the start of a list item.',
        description: 'ListItemIcon holds an icon or a small control, passed in -Content, before the ListItemText of a row. Rows without an icon can use ListItemText -Inset to keep their text aligned with the rows that have one.',
        examples: [
            {
                title: 'Icon and inset text',
                description: 'The second row has no icon, so its text is inset to stay aligned.',
                code: `New-MUIList -AriaLabel 'contacts' -Sx @{ width = '100%'; maxWidth = 360 } -Content {
    New-MUIListItem -DisablePadding -Content {
        New-MUIListItemButton -Content {
            New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Star')
            New-MUIListItemText -Primary 'Chelsea Otakan'
        }
    }
    New-MUIListItem -DisablePadding -Content {
        New-MUIListItemButton -Content {
            New-MUIListItemText -Inset -Primary 'Eric Hoffman'
        }
    }
}`,
            },
            {
                title: 'Checkbox list',
                description: 'A checkbox in the icon slot reports its state to the server.',
                code: `New-MUIList -Sx @{ width = '100%'; maxWidth = 360 } -Content {
    New-MUIListItem -Dense -Content {
        New-MUIListItemIcon -Content (
            New-MUICheckbox -Edge start -DefaultChecked -OnChange { Show-MUISnackbar -Message "Line item 1 checked: $EventData" }
        )
        New-MUIListItemText -Primary 'Line item 1'
    }
    New-MUIListItem -Dense -Content {
        New-MUIListItemIcon -Content (
            New-MUICheckbox -Edge start -OnChange { Show-MUISnackbar -Message "Line item 2 checked: $EventData" }
        )
        New-MUIListItemText -Primary 'Line item 2'
    }
}`,
            },
        ],
    },
    ListItemSecondaryAction: {
        category: 'Data display',
        synopsis: 'Creates a Material UI list item secondary action, a container positioned at the end of a list item.',
        description: 'ListItemSecondaryAction places its -Content, such as a switch or an icon button, at the end of a ListItem. It is deprecated in Material UI in favor of the ListItem -SecondaryAction parameter, which you should prefer in new pages.',
        examples: [
            {
                title: 'Settings with switches',
                description: 'Each switch sends its new state to the server.',
                code: `New-MUIList -Sx @{ width = '100%'; maxWidth = 360 } -Content {
    New-MUIListItem -Content {
        New-MUIListItemText -Primary 'Wi-Fi'
        New-MUIListItemSecondaryAction -Content {
            New-MUISwitch -Edge end -DefaultChecked -OnChange { Show-MUISnackbar -Message "Wi-Fi enabled: $EventData" }
        }
    }
    New-MUIListItem -Content {
        New-MUIListItemText -Primary 'Bluetooth'
        New-MUIListItemSecondaryAction -Content {
            New-MUISwitch -Edge end -OnChange { Show-MUISnackbar -Message "Bluetooth enabled: $EventData" }
        }
    }
}`,
            },
        ],
    },
    ListItemText: {
        category: 'Data display',
        synopsis: 'Creates a Material UI list item text with a primary and an optional secondary line.',
        description: 'ListItemText shows the -Primary text of a row and an optional -Secondary line below it. Use -Inset to align text in rows without an icon, -SlotProps to style the primary and secondary typography and -DisableTypography to render your own components without the default Typography wrapper.',
        examples: [
            {
                title: 'Primary, secondary and inset text',
                description: 'Single-line, two-line and inset rows.',
                code: `New-MUIList -Sx @{ width = '100%'; maxWidth = 360 } -Content {
    New-MUIListItem -Content {
        New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Person')
        New-MUIListItemText -Primary 'Single-line item'
    }
    New-MUIListItem -Content {
        New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Mail')
        New-MUIListItemText -Primary 'Two-line item' -Secondary 'Secondary text'
    }
    New-MUIListItem -Content {
        New-MUIListItemText -Inset -Primary 'Inset item'
    }
}`,
            },
            {
                title: 'Custom typography',
                description: 'Changes the variant and color of each line, or renders a custom component.',
                code: `New-MUIList -Sx @{ width = '100%'; maxWidth = 360 } -Content {
    New-MUIListItem -Content {
        New-MUIListItemText -Primary 'Photos' -Secondary 'Jan 9, 2014' -SlotProps @{
            primary   = @{ variant = 'subtitle1'; color = 'primary' }
            secondary = @{ variant = 'caption' }
        }
    }
    New-MUIListItem -Content {
        New-MUIListItemText -DisableTypography -Primary (New-MUIChip -Label 'New' -Color success)
    }
}`,
            },
        ],
    },
    ListSubheader: {
        category: 'Data display',
        synopsis: 'Creates a Material UI list subheader, a title for a list or a section of a list.',
        description: 'ListSubheader labels a List, usually through the List -Subheader parameter, or a section inside a long list. Subheaders stick to the top of a scrolling list unless -DisableSticky is set. Use -Color, -Inset and -DisableGutters to adjust its look.',
        examples: [
            {
                title: 'Pinned subheaders',
                description: 'Each section header stays pinned while its items scroll.',
                code: `New-MUIList -Sx @{ width = '100%'; maxWidth = 360; bgcolor = 'background.paper'; position = 'relative'; overflow = 'auto'; maxHeight = 300; '& ul' = @{ padding = 0 } } -Content {
    foreach ($sectionId in 0..4) {
        New-MUIElement -Tag li -Content {
            New-MUIElement -Tag ul -Content {
                New-MUIListSubheader -Content "I'm sticky $sectionId"
                foreach ($item in 0..2) {
                    New-MUIListItem -Content (New-MUIListItemText -Primary "Item $item")
                }
            }
        }
    }
}`,
            },
            {
                title: 'Colored and inset subheader',
                description: 'A primary colored subheader aligned with inset text.',
                code: `New-MUIList -Sx @{ width = '100%'; maxWidth = 360 } -Subheader (New-MUIListSubheader -Color primary -Inset -Content 'Settings') -Content {
    New-MUIListItem -Content (New-MUIListItemText -Inset -Primary 'Notifications')
    New-MUIListItem -Content (New-MUIListItemText -Inset -Primary 'Privacy')
}`,
            },
        ],
    },
    Menu: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI menu, a temporary list of choices that appears next to an anchor.',
        description: 'A menu displays MenuItem components on a temporary surface. Give the button that opens it an Id, pass that Id to -AnchorEl and open the menu with Set-MUIComponent; it closes itself on a backdrop click or Escape, but a MenuItem -OnClick must set open to $false to close it. Position it with -AnchorOrigin and -TransformOrigin and size its paper with -SlotProps.',
        examples: [
            {
                title: 'Basic menu',
                description: 'A button opens the menu and each item closes it after running on the server.',
                code: `New-MUIBox -Content {
    New-MUIButton -Id 'menuEx1Button' -OnClick {
        Set-MUIComponent -Id 'menuEx1' -Properties @{ open = $true }
    } -Content 'Dashboard'
    New-MUIMenu -Id 'menuEx1' -AnchorEl 'menuEx1Button' -SlotProps @{ list = @{ 'aria-labelledby' = 'menuEx1Button' } } -Content {
        New-MUIMenuItem -OnClick {
            Set-MUIComponent -Id 'menuEx1' -Properties @{ open = $false }
            Show-MUISnackbar -Message 'Profile'
        } -Content 'Profile'
        New-MUIMenuItem -OnClick {
            Set-MUIComponent -Id 'menuEx1' -Properties @{ open = $false }
            Show-MUISnackbar -Message 'My account'
        } -Content 'My account'
        New-MUIMenuItem -OnClick {
            Set-MUIComponent -Id 'menuEx1' -Properties @{ open = $false }
            Show-MUISnackbar -Message 'Logged out' -Severity info
        } -Content 'Logout'
    }
}`,
            },
            {
                title: 'Icons and dividers',
                description: 'Menu items with icons, separated by a divider.',
                code: `New-MUIBox -Content {
    New-MUIButton -Id 'menuEx2Button' -Variant outlined -OnClick {
        Set-MUIComponent -Id 'menuEx2' -Properties @{ open = $true }
    } -Content 'Edit'
    New-MUIMenu -Id 'menuEx2' -AnchorEl 'menuEx2Button' -Content {
        New-MUIMenuItem -OnClick { Set-MUIComponent -Id 'menuEx2' -Properties @{ open = $false } } -Content {
            New-MUIListItemIcon -Content (New-MUIIcon -Icon 'ContentCut' -FontSize small)
            New-MUIListItemText -Primary 'Cut'
        }
        New-MUIMenuItem -OnClick { Set-MUIComponent -Id 'menuEx2' -Properties @{ open = $false } } -Content {
            New-MUIListItemIcon -Content (New-MUIIcon -Icon 'ContentCopy' -FontSize small)
            New-MUIListItemText -Primary 'Copy'
        }
        New-MUIDivider
        New-MUIMenuItem -OnClick { Set-MUIComponent -Id 'menuEx2' -Properties @{ open = $false } } -Content {
            New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Cloud' -FontSize small)
            New-MUIListItemText -Primary 'Web clipboard'
        }
    }
}`,
            },
            {
                title: 'Positioned menu',
                description: 'The menu opens over its anchor instead of below it.',
                code: `New-MUIBox -Content {
    New-MUIButton -Id 'menuEx3Button' -OnClick {
        Set-MUIComponent -Id 'menuEx3' -Properties @{ open = $true }
    } -Content 'Positioned menu'
    New-MUIMenu -Id 'menuEx3' -AnchorEl 'menuEx3Button' -AnchorOrigin @{ vertical = 'top'; horizontal = 'left' } -TransformOrigin @{ vertical = 'top'; horizontal = 'left' } -Content {
        New-MUIMenuItem -OnClick { Set-MUIComponent -Id 'menuEx3' -Properties @{ open = $false } } -Content 'Profile'
        New-MUIMenuItem -OnClick { Set-MUIComponent -Id 'menuEx3' -Properties @{ open = $false } } -Content 'My account'
        New-MUIMenuItem -OnClick { Set-MUIComponent -Id 'menuEx3' -Properties @{ open = $false } } -Content 'Logout'
    }
}`,
            },
            {
                title: 'Long menu',
                description: 'An icon button opens a scrollable menu with a limited height.',
                code: `New-MUIBox -Content {
    New-MUIIconButton -Id 'menuEx4Button' -AriaLabel 'more' -OnClick {
        Set-MUIComponent -Id 'menuEx4' -Properties @{ open = $true }
    } -Content (New-MUIIcon -Icon 'MoreVert')
    New-MUIMenu -Id 'menuEx4' -AnchorEl 'menuEx4Button' -SlotProps @{ paper = @{ style = @{ maxHeight = 216; width = '20ch' } } } -Content {
        foreach ($option in 'None', 'Atria', 'Callisto', 'Dione', 'Ganymede', 'Hangouts Call', 'Luna', 'Oberon', 'Phobos', 'Pyxis') {
            New-MUIMenuItem -Selected:($option -eq 'Pyxis') -OnClick {
                Set-MUIComponent -Id 'menuEx4' -Properties @{ open = $false }
            } -Content $option
        }
    }
}`,
            },
        ],
    },
    MenuItem: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI menu item, a single choice inside a Menu, MenuList or Select.',
        description: 'MenuItem is a clickable row for a Menu or MenuList and an option for a Select. Handle clicks with -OnClick and use -Selected, -Disabled, -Divider and -Dense to change its state and spacing. Inside a Select, set the option value with -Props @{ value = ... }.',
        examples: [
            {
                title: 'Item states',
                description: 'Selected, divided, disabled and clickable items in a menu list.',
                code: `New-MUIPaper -Sx @{ width = 240 } -Content {
    New-MUIMenuList -Content {
        New-MUIMenuItem -Selected -Content 'Selected item'
        New-MUIMenuItem -Divider -Content 'Item with a divider'
        New-MUIMenuItem -Disabled -Content 'Disabled item'
        New-MUIMenuItem -OnClick {
            Show-MUISnackbar -Message 'You clicked the menu item.' -Severity info
        } -Content 'Click me'
    }
}`,
            },
            {
                title: 'Dense items with icons',
                description: 'Compact items that combine an icon and text.',
                code: `New-MUIPaper -Sx @{ width = 240 } -Content {
    New-MUIMenuList -Content {
        New-MUIMenuItem -Dense -Content {
            New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Person' -FontSize small)
            New-MUIListItemText -Primary 'Profile'
        }
        New-MUIMenuItem -Dense -Content {
            New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Settings' -FontSize small)
            New-MUIListItemText -Primary 'Settings'
        }
        New-MUIMenuItem -Dense -Content {
            New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Logout' -FontSize small)
            New-MUIListItemText -Primary 'Logout'
        }
    }
}`,
            },
        ],
    },
    MenuList: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI menu list, a permanently displayed list of menu items.',
        description: 'MenuList renders MenuItem components with keyboard navigation but without the popup surface of a Menu, so it is usually placed inside a Paper. Use -Dense for compact items, -AutoFocusItem to focus the first item and -DisableListWrap to stop the focus from wrapping around.',
        examples: [
            {
                title: 'Icon menu with shortcuts',
                description: 'Items with icons and keyboard shortcuts on the right.',
                code: `New-MUIPaper -Sx @{ width = 320; maxWidth = '100%' } -Content {
    New-MUIMenuList -Content {
        New-MUIMenuItem -OnClick { Show-MUISnackbar -Message 'Cut' } -Content {
            New-MUIListItemIcon -Content (New-MUIIcon -Icon 'ContentCut' -FontSize small)
            New-MUIListItemText -Primary 'Cut'
            New-MUITypography -Variant body2 -Sx @{ color = 'text.secondary' } -Content 'Ctrl+X'
        }
        New-MUIMenuItem -OnClick { Show-MUISnackbar -Message 'Copy' } -Content {
            New-MUIListItemIcon -Content (New-MUIIcon -Icon 'ContentCopy' -FontSize small)
            New-MUIListItemText -Primary 'Copy'
            New-MUITypography -Variant body2 -Sx @{ color = 'text.secondary' } -Content 'Ctrl+C'
        }
        New-MUIMenuItem -OnClick { Show-MUISnackbar -Message 'Paste' } -Content {
            New-MUIListItemIcon -Content (New-MUIIcon -Icon 'ContentPaste' -FontSize small)
            New-MUIListItemText -Primary 'Paste'
            New-MUITypography -Variant body2 -Sx @{ color = 'text.secondary' } -Content 'Ctrl+V'
        }
        New-MUIDivider
        New-MUIMenuItem -Content {
            New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Cloud' -FontSize small)
            New-MUIListItemText -Primary 'Web Clipboard'
        }
    }
}`,
            },
            {
                title: 'Dense menu',
                description: 'A compact list where inset text lines up with the checked item.',
                code: `New-MUIPaper -Sx @{ width = 320 } -Content {
    New-MUIMenuList -Dense -Content {
        New-MUIMenuItem -Content (New-MUIListItemText -Inset -Primary 'Single')
        New-MUIMenuItem -Content (New-MUIListItemText -Inset -Primary '1.15')
        New-MUIMenuItem -Content (New-MUIListItemText -Inset -Primary 'Double')
        New-MUIMenuItem -Content {
            New-MUIListItemIcon -Content (New-MUIIcon -Icon 'Check')
            New-MUIListItemText -Primary 'Custom: 1.2'
        }
        New-MUIDivider
        New-MUIMenuItem -Content (New-MUIListItemText -Primary 'Add space before paragraph')
        New-MUIMenuItem -Content (New-MUIListItemText -Primary 'Add space after paragraph')
    }
}`,
            },
        ],
    },
    MobileStepper: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI mobile stepper, a compact progress indicator with back and next buttons.',
        description: 'A mobile stepper shows the current step out of -Steps as dots, a progress bar or text, chosen with -Variant. Provide the buttons with -BackButton and -NextButton, and move between steps from the server by setting activeStep with Set-MUIComponent, because -ActiveStep is not tracked automatically. Use -Position static to keep it in the page flow.',
        examples: [
            {
                title: 'Dots',
                description: 'The Back and Next buttons read the current step and move it on the server.',
                code: `New-MUIMobileStepper -Id 'mobileStepperEx1' -Variant dots -Steps 6 -Position static -ActiveStep 0 -Sx @{ maxWidth = 400; flexGrow = 1 } -NextButton (
    New-MUIButton -Size small -EndIcon (New-MUIIcon -Icon 'KeyboardArrowRight') -OnClick {
        $step = Get-MUIComponent -Id 'mobileStepperEx1' -Property 'activeStep'
        if ($step -lt 5) {
            Set-MUIComponent -Id 'mobileStepperEx1' -Properties @{ activeStep = $step + 1 }
        }
    } -Content 'Next'
) -BackButton (
    New-MUIButton -Size small -StartIcon (New-MUIIcon -Icon 'KeyboardArrowLeft') -OnClick {
        $step = Get-MUIComponent -Id 'mobileStepperEx1' -Property 'activeStep'
        if ($step -gt 0) {
            Set-MUIComponent -Id 'mobileStepperEx1' -Properties @{ activeStep = $step - 1 }
        }
    } -Content 'Back'
)`,
            },
            {
                title: 'Progress',
                description: 'A progress bar variant showing the third of six steps.',
                code: `New-MUIMobileStepper -Variant progress -Steps 6 -Position static -ActiveStep 2 -Sx @{ maxWidth = 400; flexGrow = 1 } -NextButton (
    New-MUIButton -Size small -EndIcon (New-MUIIcon -Icon 'KeyboardArrowRight') -Content 'Next'
) -BackButton (
    New-MUIButton -Size small -StartIcon (New-MUIIcon -Icon 'KeyboardArrowLeft') -Content 'Back'
)`,
            },
            {
                title: 'Text',
                description: 'The text variant shows the step number, for example 2 / 4.',
                code: `New-MUIMobileStepper -Variant text -Steps 4 -Position static -ActiveStep 1 -Sx @{ maxWidth = 400 } -NextButton (
    New-MUIButton -Size small -Content 'Next'
) -BackButton (
    New-MUIButton -Size small -Content 'Back'
)`,
            },
        ],
    },
    Modal: {
        category: 'Utils',
        synopsis: 'Creates a Material UI modal, a low-level component that shows content above a backdrop.',
        description: 'Modal is the foundation of Dialog, Drawer, Menu and Popover; it renders a single child on top of a backdrop, traps the focus and blocks scrolling. It starts closed: open it from the server with Set-MUIComponent, and it closes itself on a backdrop click or Escape, raising -OnClose. Use -HideBackdrop, -KeepMounted and -DisablePortal to change its behavior.',
        examples: [
            {
                title: 'Basic modal',
                description: 'A button opens a centered box on top of a backdrop.',
                code: `New-MUIBox -Content {
    New-MUIButton -OnClick {
        Set-MUIComponent -Id 'modalEx1' -Properties @{ open = $true }
    } -Content 'Open modal'
    New-MUIModal -Id 'modalEx1' -AriaLabel 'Text in a modal' -Content {
        New-MUIBox -Sx @{
            position  = 'absolute'
            top       = '50%'
            left      = '50%'
            transform = 'translate(-50%, -50%)'
            width     = 400
            bgcolor   = 'background.paper'
            border    = '2px solid #000'
            boxShadow = 24
            p         = 4
        } -Content {
            New-MUITypography -Variant h6 -Component h2 -Content 'Text in a modal'
            New-MUITypography -Sx @{ mt = 2 } -Content 'Duis mollis, est non commodo luctus, nisi erat porttitor ligula.'
        }
    }
}`,
            },
            {
                title: 'Close from the server',
                description: 'A button inside the modal closes it, and -OnClose runs when the user dismisses it.',
                code: `New-MUIBox -Content {
    New-MUIButton -Variant contained -OnClick {
        Set-MUIComponent -Id 'modalEx2' -Properties @{ open = $true }
    } -Content 'Open modal'
    New-MUIModal -Id 'modalEx2' -OnClose {
        Show-MUISnackbar -Message 'The modal was dismissed.'
    } -Content {
        New-MUIBox -Sx @{ position = 'absolute'; top = '50%'; left = '50%'; transform = 'translate(-50%, -50%)'; width = 300; bgcolor = 'background.paper'; boxShadow = 24; borderRadius = 2; p = 4 } -Content {
            New-MUITypography -Variant h6 -Content 'Ready to deploy?'
            New-MUIButton -Variant contained -Sx @{ mt = 2 } -OnClick {
                Set-MUIComponent -Id 'modalEx2' -Properties @{ open = $false }
                Show-MUISnackbar -Message 'Deployment started.' -Severity success
            } -Content 'Deploy'
        }
    }
}`,
            },
        ],
    },
    NativeSelect: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI native select that uses the browser select element.',
        description: 'NativeSelect styles a native select element, which gives the best experience on mobile devices. Add options with New-MUIElement -Tag option, set the initial option with -DefaultValue and read changes with -OnChange; $EventData holds the selected value. Use -InputProps to set attributes such as name and id on the select element and -Variant to choose outlined, filled or standard.',
        examples: [
            {
                title: 'Basic native select',
                description: 'A labelled native select with three options.',
                code: `New-MUIBox -Sx @{ minWidth = 120 } -Content {
    New-MUIFormControl -FullWidth -Content {
        New-MUIInputLabel -Variant standard -Props @{ htmlFor = 'nativeSelectEx1Input' } -Content 'Age'
        New-MUINativeSelect -DefaultValue 30 -InputProps @{ name = 'age'; id = 'nativeSelectEx1Input' } -Content {
            New-MUIElement -Tag option -Attributes @{ value = 10 } -Content 'Ten'
            New-MUIElement -Tag option -Attributes @{ value = 20 } -Content 'Twenty'
            New-MUIElement -Tag option -Attributes @{ value = 30 } -Content 'Thirty'
        }
    }
}`,
            },
            {
                title: 'React to changes',
                description: 'Builds the options in a loop and shows the selected value on the server.',
                code: `New-MUIFormControl -Sx @{ m = 1; minWidth = 160 } -Content {
    New-MUIInputLabel -Variant standard -Props @{ htmlFor = 'nativeSelectEx2' } -Content 'Fruit'
    New-MUINativeSelect -Id 'nativeSelectEx2' -DefaultValue 'apple' -OnChange {
        Show-MUISnackbar -Message "You picked $EventData." -Severity info
    } -Content {
        foreach ($fruit in 'apple', 'banana', 'cherry') {
            New-MUIElement -Tag option -Attributes @{ value = $fruit } -Content $fruit
        }
    }
}`,
            },
        ],
    },
    OutlinedInput: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI outlined input, the bordered input field used by outlined text fields.',
        description: 'OutlinedInput is the low-level input behind an outlined TextField; combine it with a FormControl and an InputLabel, and pass the same text to -Label so that the notch in the border fits the label. Add icons or text with -StartAdornment and -EndAdornment, and react to typing with -OnChange; $EventData holds the new text. -Type, -Placeholder, -Multiline and -Size change the field itself.',
        examples: [
            {
                title: 'Password with a visibility toggle',
                description: 'The icon button switches the input type on the server.',
                code: `New-MUIFormControl -Variant outlined -Sx @{ m = 1; width = '25ch' } -Content {
    New-MUIInputLabel -Props @{ htmlFor = 'outlinedInputEx1' } -Content 'Password'
    New-MUIOutlinedInput -Id 'outlinedInputEx1' -Type password -Label 'Password' -EndAdornment (
        New-MUIInputAdornment -Position end -Content (
            New-MUIIconButton -AriaLabel 'toggle password visibility' -Edge end -OnClick {
                $type = Get-MUIComponent -Id 'outlinedInputEx1' -Property 'type'
                $next = if ($type -eq 'password') { 'text' } else { 'password' }
                Set-MUIComponent -Id 'outlinedInputEx1' -Properties @{ type = $next }
            } -Content (New-MUIIcon -Icon 'Visibility')
        )
    )
}`,
            },
            {
                title: 'Adornment and change events',
                description: 'A currency prefix, with each change echoed into a text below.',
                code: `New-MUIStack -Spacing 2 -Sx @{ width = '25ch' } -Content {
    New-MUIFormControl -FullWidth -Content {
        New-MUIInputLabel -Props @{ htmlFor = 'outlinedInputEx2' } -Content 'Amount'
        New-MUIOutlinedInput -Id 'outlinedInputEx2' -Label 'Amount' -StartAdornment (New-MUIInputAdornment -Position start -Content '$') -OnChange {
            Set-MUIComponent -Id 'outlinedInputEx2Text' -Content "You typed: $EventData"
        }
    }
    New-MUITypography -Id 'outlinedInputEx2Text' -Variant body2 -Content 'You typed:'
}`,
            },
            {
                title: 'Size, placeholder and multiline',
                description: 'A small input with a placeholder and a multi-line input.',
                code: `New-MUIStack -Spacing 2 -Sx @{ width = 300 } -Content {
    New-MUIOutlinedInput -Size small -Placeholder 'Search' -StartAdornment (New-MUIInputAdornment -Position start -Content (New-MUIIcon -Icon 'Search'))
    New-MUIOutlinedInput -Multiline -Rows 3 -Placeholder 'Write a comment'
}`,
            },
        ],
    },
    Pagination: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI pagination control for moving between pages of content.',
        description: 'Pagination displays page buttons for -Count pages and tracks the selected page in the browser. Handle -OnChange to load the page on the server; $EventData holds the new page number. Style it with -Color, -Variant, -Shape and -Size, and control which buttons are shown with -ShowFirstButton, -ShowLastButton, -SiblingCount and -BoundaryCount.',
        examples: [
            {
                title: 'Basic pagination',
                description: 'Default, colored and disabled pagination.',
                code: `New-MUIStack -Spacing 2 -Content {
    New-MUIPagination -Count 10
    New-MUIPagination -Count 10 -Color primary
    New-MUIPagination -Count 10 -Color secondary
    New-MUIPagination -Count 10 -Disabled
}`,
            },
            {
                title: 'Outlined and rounded',
                description: 'The outlined variant and the rounded shape.',
                code: `New-MUIStack -Spacing 2 -Content {
    New-MUIPagination -Count 10 -Variant outlined
    New-MUIPagination -Count 10 -Variant outlined -Color primary
    New-MUIPagination -Count 10 -Shape rounded
    New-MUIPagination -Count 10 -Variant outlined -Shape rounded
}`,
            },
            {
                title: 'Sizes and ranges',
                description: 'Small and large sizes, first and last buttons and a custom number of visible pages.',
                code: `New-MUIStack -Spacing 2 -Content {
    New-MUIPagination -Count 10 -Size small
    New-MUIPagination -Count 10 -Size large
    New-MUIPagination -Count 10 -ShowFirstButton -ShowLastButton
    New-MUIPagination -Count 11 -DefaultPage 6 -SiblingCount 0 -BoundaryCount 2
}`,
            },
            {
                title: 'React to page changes',
                description: 'Shows the selected page in a text that the server updates.',
                code: `New-MUIStack -Spacing 2 -Content {
    New-MUITypography -Id 'paginationEx4Text' -Content 'Page: 1'
    New-MUIPagination -Count 10 -Color primary -OnChange {
        Set-MUIComponent -Id 'paginationEx4Text' -Content "Page: $EventData"
    }
}`,
            },
        ],
    },
    PaginationItem: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI pagination item, a single page, arrow or ellipsis button of a pagination control.',
        description: 'PaginationItem is the button rendered by Pagination for each page. Use it on its own to build a custom pager: -Type selects page, previous, next, first, last or an ellipsis, -Page sets the number and -Selected highlights the current page. -Variant, -Shape, -Color and -Size match the Pagination options.',
        examples: [
            {
                title: 'Custom pager',
                description: 'Standalone items, with arrows that run on the server.',
                code: `New-MUIStack -Direction row -Spacing 1 -Content {
    New-MUIPaginationItem -Type previous -OnClick { Show-MUISnackbar -Message 'Previous page' }
    New-MUIPaginationItem -Type page -Page 1 -Selected
    New-MUIPaginationItem -Type page -Page 2
    New-MUIPaginationItem -Type 'end-ellipsis'
    New-MUIPaginationItem -Type page -Page 10
    New-MUIPaginationItem -Type next -OnClick { Show-MUISnackbar -Message 'Next page' }
}`,
            },
            {
                title: 'Outlined items',
                description: 'Rounded outlined items in the primary color.',
                code: `New-MUIStack -Direction row -Spacing 1 -Content {
    New-MUIPaginationItem -Page 1 -Variant outlined -Shape rounded -Color primary -Selected
    New-MUIPaginationItem -Page 2 -Variant outlined -Shape rounded -Color primary
    New-MUIPaginationItem -Page 3 -Variant outlined -Shape rounded -Color primary -Disabled
}`,
            },
        ],
    },
    Paper: {
        category: 'Surfaces',
        synopsis: 'Creates a Material UI paper, a surface with a background and an optional shadow.',
        description: 'Paper is the surface used by cards, menus and dialogs. Set the depth of its shadow with -Elevation (0 to 24), draw a border instead with -Variant outlined, and remove the rounded corners with -Square. Use -Component to render it as another element.',
        examples: [
            {
                title: 'Elevation',
                description: 'Papers with elevation 0, 1 and 3.',
                code: `New-MUIBox -Sx @{ display = 'flex'; flexWrap = 'wrap'; '& > :not(style)' = @{ m = 1; width = 128; height = 128 } } -Content {
    New-MUIPaper -Elevation 0
    New-MUIPaper
    New-MUIPaper -Elevation 3
}`,
            },
            {
                title: 'Variants',
                description: 'The elevation and outlined variants, and square corners.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUIPaper -Variant elevation -Sx @{ p = 2 } -Content 'Default variant'
    New-MUIPaper -Variant outlined -Sx @{ p = 2 } -Content 'Outlined variant'
    New-MUIPaper -Variant outlined -Square -Sx @{ p = 2 } -Content 'Square corners'
}`,
            },
            {
                title: 'Content on paper',
                description: 'A paper panel with text and a button that runs on the server.',
                code: `New-MUIPaper -Elevation 2 -Sx @{ p = 3; maxWidth = 400 } -Content {
    New-MUITypography -Variant h6 -GutterBottom -Content 'Server status'
    New-MUITypography -Variant body2 -Sx @{ color = 'text.secondary' } -Content 'All services are running.'
    New-MUIButton -Variant contained -Sx @{ mt = 2 } -OnClick {
        Show-MUISnackbar -Message "Checked at $(Get-Date -Format 'T')" -Severity success
    } -Content 'Check again'
}`,
            },
        ],
    },
    Popover: {
        category: 'Utils',
        synopsis: 'Creates a Material UI popover that displays content on top of another element.',
        description: 'A popover shows content anchored to another component: pass the Id of the anchor to -AnchorEl and open it with Set-MUIComponent. It closes itself on a click outside or Escape and raises -OnClose. Control where it attaches with -AnchorOrigin and which point of the popover touches the anchor with -TransformOrigin.',
        examples: [
            {
                title: 'Basic popover',
                description: 'A button opens a popover below it.',
                code: `New-MUIBox -Content {
    New-MUIButton -Id 'popoverEx1Button' -Variant contained -OnClick {
        Set-MUIComponent -Id 'popoverEx1' -Properties @{ open = $true }
    } -Content 'Open popover'
    New-MUIPopover -Id 'popoverEx1' -AnchorEl 'popoverEx1Button' -AnchorOrigin @{ vertical = 'bottom'; horizontal = 'left' } -Content {
        New-MUITypography -Sx @{ p = 2 } -Content 'The content of the Popover.'
    }
}`,
            },
            {
                title: 'Anchor and transform origin',
                description: 'The popover is centered under its anchor and reports when it closes.',
                code: `New-MUIBox -Content {
    New-MUIButton -Id 'popoverEx2Button' -Variant outlined -OnClick {
        Set-MUIComponent -Id 'popoverEx2' -Properties @{ open = $true }
    } -Content 'Centered popover'
    New-MUIPopover -Id 'popoverEx2' -AnchorEl 'popoverEx2Button' -Elevation 4 -AnchorOrigin @{ vertical = 'bottom'; horizontal = 'center' } -TransformOrigin @{ vertical = 'top'; horizontal = 'center' } -OnClose {
        Show-MUISnackbar -Message 'The popover was closed.'
    } -Content {
        New-MUITypography -Sx @{ p = 2 } -Content 'Centered below the button.'
    }
}`,
            },
            {
                title: 'Mouse over interaction',
                description: 'Hovering the text opens the popover and leaving it closes it.',
                code: `New-MUIBox -Content {
    New-MUITypography -Id 'popoverEx3Anchor' -OnMouseEnter {
        Set-MUIComponent -Id 'popoverEx3' -Properties @{ open = $true }
    } -OnMouseLeave {
        Set-MUIComponent -Id 'popoverEx3' -Properties @{ open = $false }
    } -Content 'Hover with a Popover.'
    New-MUIPopover -Id 'popoverEx3' -AnchorEl 'popoverEx3Anchor' -Sx @{ pointerEvents = 'none' } -DisableRestoreFocus -AnchorOrigin @{ vertical = 'bottom'; horizontal = 'left' } -TransformOrigin @{ vertical = 'top'; horizontal = 'left' } -Content {
        New-MUITypography -Sx @{ p = 1 } -Content 'I use Popover.'
    }
}`,
            },
        ],
    },
    Popper: {
        category: 'Utils',
        synopsis: 'Creates a Material UI popper that positions content next to an anchor element.',
        description: 'A popper floats content next to the component whose Id is passed to -AnchorEl, without a backdrop and without closing itself. Toggle it from the server by setting open with Set-MUIComponent, and choose its side with -Placement. Use -KeepMounted and -DisablePortal to control how it is rendered.',
        examples: [
            {
                title: 'Toggle a popper',
                description: 'The button reads the current state and toggles it.',
                code: `New-MUIBox -Content {
    New-MUIButton -Id 'popperEx1Button' -Variant outlined -OnClick {
        $open = Get-MUIComponent -Id 'popperEx1' -Property 'open'
        Set-MUIComponent -Id 'popperEx1' -Properties @{ open = -not $open }
    } -Content 'Toggle Popper'
    New-MUIPopper -Id 'popperEx1' -AnchorEl 'popperEx1Button' -Content {
        New-MUIBox -Sx @{ border = 1; p = 1; bgcolor = 'background.paper' } -Content 'The content of the Popper.'
    }
}`,
            },
            {
                title: 'Placement',
                description: 'Each button opens the popper on a different side of the anchor.',
                code: `New-MUIStack -Spacing 2 -Sx @{ alignItems = 'center'; py = 6 } -Content {
    New-MUIPaper -Id 'popperEx2Anchor' -Variant outlined -Sx @{ p = 4 } -Content 'Anchor'
    New-MUIStack -Direction row -Spacing 1 -Content {
        New-MUIButton -OnClick { Set-MUIComponent -Id 'popperEx2' -Properties @{ open = $true; placement = 'top' } } -Content 'Top'
        New-MUIButton -OnClick { Set-MUIComponent -Id 'popperEx2' -Properties @{ open = $true; placement = 'right' } } -Content 'Right'
        New-MUIButton -OnClick { Set-MUIComponent -Id 'popperEx2' -Properties @{ open = $true; placement = 'bottom' } } -Content 'Bottom'
        New-MUIButton -OnClick { Set-MUIComponent -Id 'popperEx2' -Properties @{ open = $true; placement = 'left' } } -Content 'Left'
        New-MUIButton -Color secondary -OnClick { Set-MUIComponent -Id 'popperEx2' -Properties @{ open = $false } } -Content 'Hide'
    }
    New-MUIPopper -Id 'popperEx2' -AnchorEl 'popperEx2Anchor' -Placement top -Content {
        New-MUIPaper -Sx @{ p = 1 } -Content 'The content of the Popper.'
    }
}`,
            },
        ],
    },
    Portal: {
        category: 'Utils',
        synopsis: 'Creates a Material UI portal that renders its children into another part of the page.',
        description: 'Portal moves its -Content into another DOM node while keeping it in the component tree. Pass the Id of the target component to -Container; without it the content is rendered at the end of the document body. Use -DisablePortal to render the children in place.',
        examples: [
            {
                title: 'Render into another component',
                description: 'The button adds a portal to the first box that renders its text in the second box.',
                code: `New-MUIBox -Content {
    New-MUIButton -Variant outlined -OnClick {
        Add-MUIComponent -ParentId 'portalEx1Source' -Content (
            New-MUIPortal -Container 'portalEx1Target' -Content (New-MUITypography -Content 'But I actually render here!')
        )
    } -Content 'Mount children'
    New-MUIBox -Id 'portalEx1Source' -Sx @{ p = 1; my = 1; border = '1px solid' } -Content {
        New-MUITypography -Content 'It looks like I will render here.'
    }
    New-MUIBox -Id 'portalEx1Target' -Sx @{ p = 1; my = 1; border = '1px solid' }
}`,
            },
            {
                title: 'Disable the portal',
                description: 'With -DisablePortal the children stay where the portal is declared.',
                code: `New-MUIBox -Sx @{ p = 1; border = '1px dashed grey' } -Content {
    New-MUIPortal -DisablePortal -Content (New-MUITypography -Content 'I render inside the dashed box.')
}`,
            },
        ],
    },
    Radio: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI radio button that selects one option from a set.',
        description: 'Radio buttons are usually placed in a RadioGroup, either directly or as the -Control of a FormControlLabel, and identified by -Value. Use -Color and -Size to change their look and -Icon and -CheckedIcon to replace the default circles. The RadioGroup -OnChange event reports the selected value.',
        examples: [
            {
                title: 'Standalone radio buttons',
                description: 'Radios without labels in a row group that reports the selection to the server.',
                code: `New-MUIRadioGroup -Row -DefaultValue 'a' -OnChange {
    Show-MUISnackbar -Message "Selected: $EventData" -Severity info
} -Content {
    New-MUIRadio -Value 'a' -Name 'radio-buttons' -SlotProps @{ input = @{ 'aria-label' = 'A' } }
    New-MUIRadio -Value 'b' -Name 'radio-buttons' -SlotProps @{ input = @{ 'aria-label' = 'B' } }
}`,
            },
            {
                title: 'Sizes',
                description: 'Small, medium and a custom larger size.',
                code: `New-MUIRadioGroup -Row -DefaultValue 'a' -Content {
    New-MUIRadio -Value 'a' -Size small
    New-MUIRadio -Value 'b'
    New-MUIRadio -Value 'c' -Sx @{ '& .MuiSvgIcon-root' = @{ fontSize = 28 } }
}`,
            },
            {
                title: 'Colors and custom icons',
                description: 'Theme colors and a heart icon instead of the circle.',
                code: `New-MUIRadioGroup -Row -DefaultValue 'secondary' -Content {
    New-MUIRadio -Value 'default' -Color default
    New-MUIRadio -Value 'secondary' -Color secondary
    New-MUIRadio -Value 'success' -Color success
    New-MUIRadio -Value 'favorite' -Icon (New-MUIIcon -Icon 'FavoriteBorder') -CheckedIcon (New-MUIIcon -Icon 'Favorite') -Sx @{ color = 'pink'; '&.Mui-checked' = @{ color = 'pink' } }
}`,
            },
        ],
    },
    RadioGroup: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI radio group that manages a set of radio buttons.',
        description: 'RadioGroup holds Radio buttons, usually wrapped in FormControlLabel components, and tracks the selected value in the browser. Set the initial selection with -DefaultValue or -Value, lay the options out horizontally with -Row and handle -OnChange on the server; $EventData holds the new value. Read the current value at any time with Get-MUIComponent.',
        examples: [
            {
                title: 'Radio group',
                description: 'A labelled group with a default selection.',
                code: `New-MUIFormControl -Content {
    New-MUIFormLabel -Id 'radioGroupEx1Label' -Content 'Gender'
    New-MUIRadioGroup -DefaultValue 'female' -Name 'radio-buttons-group' -Props @{ 'aria-labelledby' = 'radioGroupEx1Label' } -Content {
        New-MUIFormControlLabel -Value 'female' -Control (New-MUIRadio) -Label 'Female'
        New-MUIFormControlLabel -Value 'male' -Control (New-MUIRadio) -Label 'Male'
        New-MUIFormControlLabel -Value 'other' -Control (New-MUIRadio) -Label 'Other'
    }
}`,
            },
            {
                title: 'Row with a disabled option',
                description: 'Options laid out horizontally, one of them disabled.',
                code: `New-MUIFormControl -Content {
    New-MUIFormLabel -Content 'Gender'
    New-MUIRadioGroup -Row -DefaultValue 'female' -Content {
        New-MUIFormControlLabel -Value 'female' -Control (New-MUIRadio) -Label 'Female'
        New-MUIFormControlLabel -Value 'male' -Control (New-MUIRadio) -Label 'Male'
        New-MUIFormControlLabel -Value 'other' -Control (New-MUIRadio) -Label 'Other'
        New-MUIFormControlLabel -Value 'disabled' -Disabled -Control (New-MUIRadio) -Label 'Disabled'
    }
}`,
            },
            {
                title: 'Server events',
                description: 'The group reports each change, and the button reads the current value.',
                code: `New-MUIStack -Spacing 1 -Content {
    New-MUIFormControl -Content {
        New-MUIFormLabel -Content 'Plan'
        New-MUIRadioGroup -Id 'radioGroupEx3' -Value 'free' -OnChange {
            Show-MUISnackbar -Message "You switched to the $EventData plan." -Severity info
        } -Content {
            New-MUIFormControlLabel -Value 'free' -Control (New-MUIRadio) -Label 'Free'
            New-MUIFormControlLabel -Value 'pro' -Control (New-MUIRadio) -Label 'Pro'
            New-MUIFormControlLabel -Value 'enterprise' -Control (New-MUIRadio) -Label 'Enterprise'
        }
    }
    New-MUIButton -Variant contained -OnClick {
        $plan = Get-MUIComponent -Id 'radioGroupEx3' -Property 'value'
        Show-MUISnackbar -Message "Current plan: $plan"
    } -Content 'Read the value'
}`,
            },
            {
                title: 'Label placement',
                description: 'Labels on each side of the radio button.',
                code: `New-MUIFormControl -Content {
    New-MUIFormLabel -Content 'Label placement'
    New-MUIRadioGroup -Row -DefaultValue 'top' -Content {
        New-MUIFormControlLabel -Value 'bottom' -Control (New-MUIRadio) -Label 'Bottom' -LabelPlacement bottom
        New-MUIFormControlLabel -Value 'top' -Control (New-MUIRadio) -Label 'Top' -LabelPlacement top
        New-MUIFormControlLabel -Value 'start' -Control (New-MUIRadio) -Label 'Start' -LabelPlacement start
        New-MUIFormControlLabel -Value 'end' -Control (New-MUIRadio) -Label 'End' -LabelPlacement end
    }
}`,
            },
        ],
    },
    Rating: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI rating that lets users give a score with stars or other icons.',
        description: 'Rating shows a row of -Max icons (5 by default) and tracks the selected value in the browser. Set the starting score with -DefaultValue or -Value, allow fractions with -Precision and handle -OnChange on the server; $EventData holds the new score. Use -ReadOnly or -Disabled to display a score only, and -Icon, -EmptyIcon and -GetLabelText to customize it.',
        examples: [
            {
                title: 'Basic rating',
                description: 'An editable rating that reports changes, a read-only rating and a disabled rating.',
                code: `New-MUIStack -Spacing 1 -Content {
    New-MUITypography -Component legend -Content 'Rate this'
    New-MUIRating -Name 'simple-controlled' -DefaultValue 2 -OnChange {
        Show-MUISnackbar -Message "You gave $EventData stars." -Severity success
    }
    New-MUITypography -Component legend -Content 'Read only'
    New-MUIRating -Name 'read-only' -Value 3 -ReadOnly
    New-MUITypography -Component legend -Content 'Disabled'
    New-MUIRating -Name 'disabled' -Value 2 -Disabled
}`,
            },
            {
                title: 'Rating precision',
                description: 'Half stars with -Precision 0.5.',
                code: `New-MUIStack -Spacing 1 -Content {
    New-MUIRating -Name 'half-rating' -DefaultValue 2.5 -Precision 0.5
    New-MUIRating -Name 'half-rating-read' -DefaultValue 2.5 -Precision 0.5 -ReadOnly
}`,
            },
            {
                title: 'Sizes',
                description: 'Small, medium and large ratings.',
                code: `New-MUIStack -Spacing 1 -Content {
    New-MUIRating -Name 'size-small' -DefaultValue 2 -Size small
    New-MUIRating -Name 'size-medium' -DefaultValue 2
    New-MUIRating -Name 'size-large' -DefaultValue 2 -Size large
}`,
            },
            {
                title: 'Customized rating',
                description: 'Heart icons with a custom color and label, and a ten point scale.',
                code: `New-MUIStack -Spacing 1 -Content {
    New-MUIRating -Name 'customized-color' -DefaultValue 2 -Precision 0.5 -Icon (New-MUIIcon -Icon 'Favorite' -FontSize inherit) -EmptyIcon (New-MUIIcon -Icon 'FavoriteBorder' -FontSize inherit) -GetLabelText (
        New-MUIFunction -Script '(value) => value + " Heart" + (value !== 1 ? "s" : "")'
    ) -Sx @{
        '& .MuiRating-iconFilled' = @{ color = '#ff6d75' }
        '& .MuiRating-iconHover'  = @{ color = '#ff3d47' }
    }
    New-MUIRating -Name 'customized-10' -DefaultValue 2 -Max 10
}`,
            },
        ],
    },
    ScopedCssBaseline: {
        category: 'Utils',
        synopsis: 'Creates a Material UI scoped CSS baseline that normalizes styles for its children only.',
        description: 'ScopedCssBaseline applies the CssBaseline normalization, such as the theme background, text color and font smoothing, to its -Content instead of the whole page. It is useful when migrating part of an existing page to Material UI. Use -EnableColorScheme to also set the color-scheme of the scoped element.',
        examples: [
            {
                title: 'Scoped baseline',
                description: 'Only the content inside the component receives the baseline styles.',
                code: `New-MUIScopedCssBaseline -EnableColorScheme -Content {
    New-MUIBox -Sx @{ p = 2 } -Content {
        New-MUITypography -Variant h6 -Content 'Scoped baseline'
        New-MUITypography -Content 'Only the elements inside this component receive the CssBaseline normalization.'
    }
}`,
            },
        ],
    },
    Select: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI select that lets users pick one or more values from a menu.',
        description: 'Select displays MenuItem options in a menu and tracks the selected value in the browser; set each option value with -Props @{ value = ... }. Place it in a FormControl with an InputLabel, passing the label Id to -LabelId and the label text to -Label, and handle -OnChange on the server; $EventData holds the new value. Use -Multiple with -RenderValue for multi-selection, and -Variant, -Error and -Disabled to change its look.',
        examples: [
            {
                title: 'Basic select',
                description: 'A labelled select that reports the selection to the server.',
                code: `New-MUIBox -Sx @{ minWidth = 120 } -Content {
    New-MUIFormControl -FullWidth -Content {
        New-MUIInputLabel -Id 'selectEx1Label' -Content 'Age'
        New-MUISelect -LabelId 'selectEx1Label' -Label 'Age' -DefaultValue '' -OnChange {
            Show-MUISnackbar -Message "Age: $EventData" -Severity info
        } -Content {
            New-MUIMenuItem -Props @{ value = 10 } -Content 'Ten'
            New-MUIMenuItem -Props @{ value = 20 } -Content 'Twenty'
            New-MUIMenuItem -Props @{ value = 30 } -Content 'Thirty'
        }
    }
}`,
            },
            {
                title: 'Variants and helper text',
                description: 'Standard and filled selects with an empty option and helper text.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUIFormControl -Variant standard -Sx @{ minWidth = 120 } -Content {
        New-MUIInputLabel -Id 'selectEx2StandardLabel' -Content 'Age'
        New-MUISelect -LabelId 'selectEx2StandardLabel' -DefaultValue '' -Content {
            New-MUIMenuItem -Props @{ value = '' } -Content (New-MUIElement -Tag em -Content 'None')
            New-MUIMenuItem -Props @{ value = 10 } -Content 'Ten'
            New-MUIMenuItem -Props @{ value = 20 } -Content 'Twenty'
        }
        New-MUIFormHelperText -Content 'Standard variant'
    }
    New-MUIFormControl -Variant filled -Sx @{ minWidth = 120 } -Content {
        New-MUIInputLabel -Id 'selectEx2FilledLabel' -Content 'Age'
        New-MUISelect -LabelId 'selectEx2FilledLabel' -DefaultValue '' -Content {
            New-MUIMenuItem -Props @{ value = '' } -Content (New-MUIElement -Tag em -Content 'None')
            New-MUIMenuItem -Props @{ value = 10 } -Content 'Ten'
            New-MUIMenuItem -Props @{ value = 20 } -Content 'Twenty'
        }
        New-MUIFormHelperText -Content 'Filled variant'
    }
}`,
            },
            {
                title: 'Multiple select',
                description: 'Several names can be selected; the button reads the selection on the server.',
                code: `New-MUIStack -Spacing 2 -Sx @{ width = 300 } -Content {
    New-MUIFormControl -FullWidth -Content {
        New-MUIInputLabel -Id 'selectEx3Label' -Content 'Names'
        New-MUISelect -Id 'selectEx3' -LabelId 'selectEx3Label' -Label 'Names' -Multiple -Value @() -RenderValue (
            New-MUIFunction -Script '(selected) => selected.length + " selected"'
        ) -MenuProps @{ slotProps = @{ paper = @{ style = @{ maxHeight = 224 } } } } -Content {
            foreach ($name in 'Oliver Hansen', 'Van Henry', 'April Tucker', 'Ralph Hubbard', 'Omar Alexander') {
                New-MUIMenuItem -Props @{ value = $name } -Content $name
            }
        }
    }
    New-MUIButton -Variant contained -OnClick {
        $names = Get-MUIComponent -Id 'selectEx3' -Property 'value'
        Show-MUISnackbar -Message ('Selected: ' + ($names -join ', '))
    } -Content 'Show selection'
}`,
            },
            {
                title: 'Error and disabled',
                description: 'A select in the error state and a disabled select.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUIFormControl -Error -Sx @{ minWidth = 140 } -Content {
        New-MUIInputLabel -Id 'selectEx4ErrorLabel' -Content 'Name'
        New-MUISelect -LabelId 'selectEx4ErrorLabel' -Label 'Name' -DefaultValue 'Hai' -Content {
            New-MUIMenuItem -Props @{ value = 'Hai' } -Content 'Hai'
            New-MUIMenuItem -Props @{ value = 'Olivier' } -Content 'Olivier'
        }
        New-MUIFormHelperText -Content 'This name is already taken'
    }
    New-MUIFormControl -Disabled -Sx @{ minWidth = 140 } -Content {
        New-MUIInputLabel -Id 'selectEx4DisabledLabel' -Content 'Name'
        New-MUISelect -LabelId 'selectEx4DisabledLabel' -Label 'Name' -DefaultValue 'Hai' -Content {
            New-MUIMenuItem -Props @{ value = 'Hai' } -Content 'Hai'
            New-MUIMenuItem -Props @{ value = 'Olivier' } -Content 'Olivier'
        }
        New-MUIFormHelperText -Content 'Disabled'
    }
}`,
            },
        ],
    },
};
