// Documentation for the generated New-MUI* cmdlets: Avatar..CssBaseline.
export default {
    Avatar: {
        category: 'Data display',
        synopsis: 'Creates a Material UI avatar that shows a picture, initials or an icon for a person or an object.',
        description: 'Avatars appear throughout Material Design, from tables to dialog menus. Use -Src and -Alt to show an image, or pass letters or an icon in -Content when there is no picture. Use -Variant to choose a circular, rounded or square shape, and -Sx to change the size and the background color.',
        examples: [
            {
                title: 'Image avatars',
                description: 'Avatars created from image URLs.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUIAvatar -Alt 'Remy Sharp' -Src 'https://mui.com/static/images/avatar/1.jpg'
    New-MUIAvatar -Alt 'Travis Howard' -Src 'https://mui.com/static/images/avatar/2.jpg'
    New-MUIAvatar -Alt 'Cindy Baker' -Src 'https://mui.com/static/images/avatar/3.jpg'
}`,
            },
            {
                title: 'Letter avatars',
                description: 'Avatars that show initials on custom background colors.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUIAvatar -Content 'H'
    New-MUIAvatar -Sx @{ bgcolor = '#ff5722' } -Content 'N'
    New-MUIAvatar -Sx @{ bgcolor = '#673ab7' } -Content 'OP'
}`,
            },
            {
                title: 'Sizes',
                description: 'Changes the size of the avatar with the width and height style rules.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
    New-MUIAvatar -Alt 'Remy Sharp' -Src 'https://mui.com/static/images/avatar/1.jpg' -Sx @{ width = 24; height = 24 }
    New-MUIAvatar -Alt 'Remy Sharp' -Src 'https://mui.com/static/images/avatar/1.jpg'
    New-MUIAvatar -Alt 'Remy Sharp' -Src 'https://mui.com/static/images/avatar/1.jpg' -Sx @{ width = 56; height = 56 }
}`,
            },
            {
                title: 'Icons and variants',
                description: 'Icon avatars with the rounded and square variants; the last one runs a script on the server when clicked.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUIAvatar -Content (New-MUIIcon -Icon 'Folder')
    New-MUIAvatar -Variant rounded -Sx @{ bgcolor = '#4caf50' } -Content (New-MUIIcon -Icon 'Assignment')
    New-MUIAvatar -Variant square -Sx @{ bgcolor = '#e91e63'; cursor = 'pointer' } -OnClick {
        Show-MUISnackbar -Message 'You clicked the square avatar.'
    } -Content (New-MUIIcon -Icon 'Pageview')
}`,
            },
        ],
    },
    AvatarGroup: {
        category: 'Data display',
        synopsis: 'Creates a Material UI avatar group that renders its avatars as a stack.',
        description: 'AvatarGroup overlaps the Avatar components it contains. Use -Max to limit the number of visible avatars and -Total to set the number of people when only some of them are rendered; the surplus is shown as a "+x" avatar that -RenderSurplus can customize. Use -Spacing to tighten the overlap.',
        examples: [
            {
                title: 'Grouped',
                description: 'Only three avatars and a +2 surplus are shown because of -Max 4.',
                code: `New-MUIAvatarGroup -Max 4 -Content {
    New-MUIAvatar -Alt 'Remy Sharp' -Src 'https://mui.com/static/images/avatar/1.jpg'
    New-MUIAvatar -Alt 'Travis Howard' -Src 'https://mui.com/static/images/avatar/2.jpg'
    New-MUIAvatar -Alt 'Cindy Baker' -Src 'https://mui.com/static/images/avatar/3.jpg'
    New-MUIAvatar -Alt 'Agnes Walker' -Src 'https://mui.com/static/images/avatar/4.jpg'
    New-MUIAvatar -Alt 'Trevor Henderson' -Src 'https://mui.com/static/images/avatar/5.jpg'
}`,
            },
            {
                title: 'Total avatars',
                description: 'Renders four avatars and reports a total of 24.',
                code: `New-MUIAvatarGroup -Total 24 -Content {
    New-MUIAvatar -Alt 'Remy Sharp' -Src 'https://mui.com/static/images/avatar/1.jpg'
    New-MUIAvatar -Alt 'Travis Howard' -Src 'https://mui.com/static/images/avatar/2.jpg'
    New-MUIAvatar -Alt 'Agnes Walker' -Src 'https://mui.com/static/images/avatar/4.jpg'
    New-MUIAvatar -Alt 'Trevor Henderson' -Src 'https://mui.com/static/images/avatar/5.jpg'
}`,
            },
            {
                title: 'Custom surplus and spacing',
                description: 'Formats the surplus with a JavaScript function and uses the small spacing.',
                code: `New-MUIAvatarGroup -Total 4251 -Spacing small -RenderSurplus (New-MUIFunction -Script '(surplus) => "+" + surplus.toString()[0] + "k"') -Content {
    New-MUIAvatar -Alt 'Remy Sharp' -Src 'https://mui.com/static/images/avatar/1.jpg'
    New-MUIAvatar -Alt 'Travis Howard' -Src 'https://mui.com/static/images/avatar/2.jpg'
    New-MUIAvatar -Alt 'Agnes Walker' -Src 'https://mui.com/static/images/avatar/4.jpg'
    New-MUIAvatar -Alt 'Trevor Henderson' -Src 'https://mui.com/static/images/avatar/5.jpg'
}`,
            },
        ],
    },
    Backdrop: {
        category: 'Feedback',
        synopsis: 'Creates a Material UI backdrop that dims the page to show a loading state or focus on a particular element.',
        description: 'The backdrop covers the whole page with a dark layer and displays its -Content in the center, usually a progress indicator. It starts hidden; open it from the server with Set-MUIComponent and the open property, or set -Open to show it immediately. Use -Invisible for a transparent backdrop and -OnClick to react when the user clicks it.',
        examples: [
            {
                title: 'Basic backdrop',
                description: 'A button opens the backdrop and a click on the backdrop closes it.',
                code: `New-MUIBox -Content {
    New-MUIButton -Content 'Show backdrop' -OnClick {
        Set-MUIComponent -Id 'backdropEx1' -Properties @{ open = $true }
    }
    New-MUIBackdrop -Id 'backdropEx1' -Sx @{ color = '#fff'; zIndex = 1201 } -OnClick {
        Set-MUIComponent -Id 'backdropEx1' -Properties @{ open = $false }
    } -Content (New-MUICircularProgress -Color inherit)
}`,
            },
            {
                title: 'Long-running task',
                description: 'Shows the backdrop while a server script runs and hides it when the script completes.',
                code: `New-MUIBox -Content {
    New-MUIButton -Variant contained -Content 'Run task' -OnClick {
        Set-MUIComponent -Id 'backdropEx2' -Properties @{ open = $true }
        Start-Sleep -Seconds 3
        Set-MUIComponent -Id 'backdropEx2' -Properties @{ open = $false }
        Show-MUISnackbar -Message 'The task completed.' -Severity success
    }
    New-MUIBackdrop -Id 'backdropEx2' -Sx @{ color = '#fff'; zIndex = 1201 } -Content {
        New-MUIStack -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
            New-MUICircularProgress -Color inherit
            New-MUITypography -Content 'Working...'
        }
    }
}`,
            },
        ],
    },
    Badge: {
        category: 'Data display',
        synopsis: 'Creates a Material UI badge that shows a small count or status indicator on top of its content.',
        description: 'A badge displays -BadgeContent at the top right of its child, typically an icon or an avatar. Use -Color to change its color, -Max to cap large numbers, -ShowZero to display a zero and -Invisible to hide it. Use -Variant dot for a simple indicator and -AnchorOrigin to move it to another corner.',
        examples: [
            {
                title: 'Basic badges',
                description: 'Badges with the primary, secondary and success colors.',
                code: `New-MUIStack -Direction row -Spacing 4 -Content {
    New-MUIBadge -BadgeContent 4 -Color primary -Content (New-MUIIcon -Icon 'Mail' -Color action)
    New-MUIBadge -BadgeContent 4 -Color secondary -Content (New-MUIIcon -Icon 'Mail' -Color action)
    New-MUIBadge -BadgeContent 4 -Color success -Content (New-MUIIcon -Icon 'Mail' -Color action)
}`,
            },
            {
                title: 'Badge visibility',
                description: 'Buttons change the count on the server and a switch hides the badge.',
                code: `New-MUIStack -Direction row -Spacing 3 -Sx @{ alignItems = 'center' } -Content {
    New-MUIBadge -Id 'badgeEx2' -BadgeContent 1 -Color secondary -Content (New-MUIIcon -Icon 'Mail')
    New-MUIButtonGroup -Size small -Content {
        New-MUIButton -AriaLabel 'reduce' -Content (New-MUIIcon -Icon 'Remove' -FontSize small) -OnClick {
            $count = [int](Get-MUIComponent -Id 'badgeEx2' -Property badgeContent)
            Set-MUIComponent -Id 'badgeEx2' -Properties @{ badgeContent = [Math]::Max($count - 1, 0) }
        }
        New-MUIButton -AriaLabel 'increase' -Content (New-MUIIcon -Icon 'Add' -FontSize small) -OnClick {
            $count = [int](Get-MUIComponent -Id 'badgeEx2' -Property badgeContent)
            Set-MUIComponent -Id 'badgeEx2' -Properties @{ badgeContent = $count + 1 }
        }
    }
    New-MUIFormControlLabel -Label 'Show badge' -Control (New-MUISwitch -DefaultChecked -OnChange {
        Set-MUIComponent -Id 'badgeEx2' -Properties @{ invisible = -not $EventData }
    })
}`,
            },
            {
                title: 'Maximum value',
                description: 'Large counts are capped at 99 or at -Max, and -ShowZero displays a zero count.',
                code: `New-MUIStack -Direction row -Spacing 4 -Content {
    New-MUIBadge -BadgeContent 99 -Color secondary -Content (New-MUIIcon -Icon 'Mail')
    New-MUIBadge -BadgeContent 100 -Color secondary -Content (New-MUIIcon -Icon 'Mail')
    New-MUIBadge -BadgeContent 1000 -Max 999 -Color secondary -Content (New-MUIIcon -Icon 'Mail')
    New-MUIBadge -BadgeContent 0 -ShowZero -Color primary -Content (New-MUIIcon -Icon 'Mail')
}`,
            },
            {
                title: 'Dot badges and alignment',
                description: 'Dot badges and badges anchored to other corners, including one on an avatar.',
                code: `New-MUIStack -Direction row -Spacing 4 -Sx @{ alignItems = 'center' } -Content {
    New-MUIBadge -Variant dot -Color secondary -Content (New-MUIIcon -Icon 'Mail')
    New-MUIBadge -BadgeContent 5 -Color primary -AnchorOrigin @{ vertical = 'bottom'; horizontal = 'left' } -Content (New-MUIIcon -Icon 'Mail')
    New-MUIBadge -Variant dot -Overlap circular -Color success -AnchorOrigin @{ vertical = 'bottom'; horizontal = 'right' } -Content {
        New-MUIAvatar -Alt 'Remy Sharp' -Src 'https://mui.com/static/images/avatar/1.jpg'
    }
}`,
            },
        ],
    },
    BottomNavigation: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI bottom navigation bar that lets users switch between top-level views.',
        description: 'Bottom navigation bars display three to five destinations at the bottom of a screen, each one a BottomNavigationAction with a -Label and an -Icon. The selected action is tracked in the browser; set the initial one with -Value (the index of the action or its -Value) and handle -OnChange to react on the server, where $EventData holds the new value. Use -ShowLabels to show the labels of the actions that are not selected.',
        examples: [
            {
                title: 'Bottom navigation',
                description: 'Three actions that always show their labels.',
                code: `New-MUIBox -Sx @{ width = 500 } -Content {
    New-MUIBottomNavigation -ShowLabels -Value 0 -OnChange {
        Show-MUISnackbar -Message "You selected action $EventData"
    } -Content {
        New-MUIBottomNavigationAction -Label 'Recents' -Icon (New-MUIIcon -Icon 'Restore')
        New-MUIBottomNavigationAction -Label 'Favorites' -Icon (New-MUIIcon -Icon 'Favorite')
        New-MUIBottomNavigationAction -Label 'Nearby' -Icon (New-MUIIcon -Icon 'LocationOn')
    }
}`,
            },
            {
                title: 'Values and labels',
                description: 'Actions with named values; only the selected action shows its label and the server updates the page.',
                code: `New-MUIStack -Spacing 2 -Sx @{ width = 500 } -Content {
    New-MUITypography -Id 'bottomNavigationEx2Page' -Content 'Showing recents'
    New-MUIBottomNavigation -Value 'recents' -OnChange {
        Set-MUIComponent -Id 'bottomNavigationEx2Page' -Content "Showing $EventData"
    } -Content {
        New-MUIBottomNavigationAction -Label 'Recents' -Value 'recents' -Icon (New-MUIIcon -Icon 'Restore')
        New-MUIBottomNavigationAction -Label 'Favorites' -Value 'favorites' -Icon (New-MUIIcon -Icon 'Favorite')
        New-MUIBottomNavigationAction -Label 'Nearby' -Value 'nearby' -Icon (New-MUIIcon -Icon 'LocationOn')
        New-MUIBottomNavigationAction -Label 'Folder' -Value 'folder' -Icon (New-MUIIcon -Icon 'Folder')
    }
}`,
            },
        ],
    },
    BottomNavigationAction: {
        category: 'Navigation',
        synopsis: 'Creates a Material UI bottom navigation action, one destination of a bottom navigation bar.',
        description: 'BottomNavigationAction is placed inside a BottomNavigation and shows an -Icon and a -Label. Set -Value to identify the action in the OnChange event of the bar, -ShowLabel to always show its label and -Disabled to prevent selecting it.',
        examples: [
            {
                title: 'Actions with values',
                description: 'The second action always shows its label and the third one runs a script on the server when clicked.',
                code: `New-MUIBottomNavigation -Value 'favorites' -Sx @{ width = 400 } -Content {
    New-MUIBottomNavigationAction -Label 'Favorites' -Value 'favorites' -Icon (New-MUIIcon -Icon 'Favorite')
    New-MUIBottomNavigationAction -Label 'Archive' -Value 'archive' -ShowLabel -Icon (New-MUIIcon -Icon 'Archive')
    New-MUIBottomNavigationAction -Label 'Refresh' -Value 'refresh' -Icon (New-MUIIcon -Icon 'Refresh') -OnClick {
        Show-MUISnackbar -Message 'Refreshing...' -Severity info
    }
}`,
            },
        ],
    },
    Box: {
        category: 'Layout',
        synopsis: 'Creates a Material UI box, a generic container for grouping and styling other components.',
        description: 'The Box component is a div by default and the most flexible way to apply theme-aware styles with -Sx, such as spacing, colors, borders and flexbox layout. Use -Component to render another HTML element, for example a section or a span.',
        examples: [
            {
                title: 'Basic box',
                description: 'A box that renders as a section element with a dashed border.',
                code: `New-MUIBox -Component section -Sx @{ p = 2; border = '1px dashed grey' } -Content {
    New-MUITypography -Content 'This Box renders as an HTML section element.'
}`,
            },
            {
                title: 'Theme-aware styles',
                description: 'Uses theme colors and a hover state in the sx hashtable.',
                code: `New-MUIBox -Sx @{
    width = 100
    height = 100
    borderRadius = 1
    bgcolor = 'primary.main'
    '&:hover' = @{ bgcolor = 'primary.dark' }
}`,
            },
            {
                title: 'Flex layout',
                description: 'Lays out child boxes in a row with a gap between them.',
                code: `New-MUIBox -Sx @{ display = 'flex'; gap = 2; p = 2; bgcolor = 'grey.100'; borderRadius = 2 } -Content {
    foreach ($i in 1..3) {
        New-MUIBox -Sx @{ flex = 1; p = 2; bgcolor = 'background.paper'; boxShadow = 1; textAlign = 'center' } -Content "Item $i"
    }
}`,
            },
        ],
    },
    Breadcrumbs: {
        category: 'Navigation',
        synopsis: 'Creates Material UI breadcrumbs that show the location of the current page in a navigational hierarchy.',
        description: 'Breadcrumbs consist of a list of links that help a user visualize where a page is in the hierarchy of a site. Put Link components in -Content and finish with a Typography for the current page. Use -Separator to replace the slash and -MaxItems to collapse long trails.',
        examples: [
            {
                title: 'Basic breadcrumbs',
                description: 'Two links followed by the current page.',
                code: `New-MUIBreadcrumbs -AriaLabel 'breadcrumb' -Content {
    New-MUILink -Underline hover -Color inherit -Href '#' -Content 'MUI'
    New-MUILink -Underline hover -Color inherit -Href '#' -Content 'Core'
    New-MUITypography -Sx @{ color = 'text.primary' } -Content 'Breadcrumbs'
}`,
            },
            {
                title: 'Custom separator',
                description: 'Breadcrumbs with a text separator and an icon separator.',
                code: `New-MUIStack -Spacing 2 -Content {
    foreach ($separator in @('-', (New-MUIIcon -Icon 'NavigateNext' -FontSize small))) {
        New-MUIBreadcrumbs -Separator $separator -AriaLabel 'breadcrumb' -Content {
            New-MUILink -Underline hover -Color inherit -Href '#' -Content 'MUI'
            New-MUILink -Underline hover -Color inherit -Href '#' -Content 'Core'
            New-MUITypography -Sx @{ color = 'text.primary' } -Content 'Breadcrumbs'
        }
    }
}`,
            },
            {
                title: 'Collapsed breadcrumbs',
                description: 'With -MaxItems 2 the middle links are hidden behind an ellipsis that expands them.',
                code: `New-MUIBreadcrumbs -MaxItems 2 -AriaLabel 'breadcrumb' -Content {
    New-MUILink -Underline hover -Color inherit -Href '#' -Content 'Home'
    New-MUILink -Underline hover -Color inherit -Href '#' -Content 'Catalog'
    New-MUILink -Underline hover -Color inherit -Href '#' -Content 'Accessories'
    New-MUILink -Underline hover -Color inherit -Href '#' -Content 'New Collection'
    New-MUITypography -Sx @{ color = 'text.primary' } -Content 'Belts'
}`,
            },
            {
                title: 'Breadcrumbs with icons',
                description: 'Links with icons that run a script on the server when clicked.',
                code: `New-MUIBreadcrumbs -AriaLabel 'breadcrumb' -Content {
    New-MUILink -Component button -Underline hover -Color inherit -Sx @{ display = 'flex'; alignItems = 'center' } -OnClick {
        Show-MUISnackbar -Message 'Navigating to MUI'
    } -Content {
        New-MUIIcon -Icon 'Home' -FontSize inherit -Sx @{ mr = 0.5 }
        'MUI'
    }
    New-MUILink -Component button -Underline hover -Color inherit -Sx @{ display = 'flex'; alignItems = 'center' } -OnClick {
        Show-MUISnackbar -Message 'Navigating to Core'
    } -Content {
        New-MUIIcon -Icon 'Whatshot' -FontSize inherit -Sx @{ mr = 0.5 }
        'Core'
    }
    New-MUITypography -Sx @{ color = 'text.primary'; display = 'flex'; alignItems = 'center' } -Content {
        New-MUIIcon -Icon 'Grain' -FontSize inherit -Sx @{ mr = 0.5 }
        'Breadcrumb'
    }
}`,
            },
        ],
    },
    Button: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI button that lets users take an action with a single click.',
        description: 'Buttons communicate actions that users can take. Use -Variant to choose between text, contained and outlined buttons, -Color and -Size to change their appearance, and -StartIcon or -EndIcon to add icons. Handle -OnClick to run a script on the server, set -Href to make the button a link and use -Loading to show a progress indicator while work is in progress.',
        examples: [
            {
                title: 'Basic button',
                description: 'The text, contained and outlined variants, each running a script on the server.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUIButton -Variant text -Content 'Text' -OnClick { Show-MUISnackbar -Message 'You clicked the text button.' }
    New-MUIButton -Variant contained -Content 'Contained' -OnClick { Show-MUISnackbar -Message 'You clicked the contained button.' }
    New-MUIButton -Variant outlined -Content 'Outlined' -OnClick { Show-MUISnackbar -Message 'You clicked the outlined button.' }
}`,
            },
            {
                title: 'Colors, sizes and states',
                description: 'Buttons with theme colors, a disabled button, a link and the three sizes.',
                code: `New-MUIStack -Spacing 2 -Content {
    New-MUIStack -Direction row -Spacing 2 -Content {
        New-MUIButton -Color secondary -Content 'Secondary'
        New-MUIButton -Variant contained -Color success -Content 'Success'
        New-MUIButton -Variant outlined -Color error -Content 'Error'
        New-MUIButton -Variant contained -Disabled -Content 'Disabled'
        New-MUIButton -Href '#' -Content 'Link'
    }
    New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
        New-MUIButton -Variant contained -Size small -Content 'Small'
        New-MUIButton -Variant contained -Size medium -Content 'Medium'
        New-MUIButton -Variant contained -Size large -Content 'Large'
    }
}`,
            },
            {
                title: 'Buttons with icons',
                description: 'Icons before and after the label.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUIButton -Variant outlined -StartIcon (New-MUIIcon -Icon 'Delete') -Content 'Delete'
    New-MUIButton -Variant contained -EndIcon (New-MUIIcon -Icon 'Send') -Content 'Send'
}`,
            },
            {
                title: 'Loading',
                description: 'The Save button shows a loading indicator while the server script runs.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUIButton -Id 'buttonEx4' -Variant outlined -LoadingPosition start -StartIcon (New-MUIIcon -Icon 'Save') -Content 'Save' -OnClick {
        Set-MUIComponent -Id 'buttonEx4' -Properties @{ loading = $true }
        Start-Sleep -Seconds 2
        Set-MUIComponent -Id 'buttonEx4' -Properties @{ loading = $false }
        Show-MUISnackbar -Message 'Saved.' -Severity success
    }
    New-MUIButton -Loading -Variant outlined -Content 'Submit'
    New-MUIButton -Loading -LoadingIndicator 'Loading...' -Variant outlined -Content 'Fetch data'
}`,
            },
        ],
    },
    ButtonBase: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI button base, an unstyled clickable surface with a ripple effect.',
        description: 'ButtonBase is the building block of Button and IconButton. Use it to turn any content into an accessible button with a ripple, then style it with -Sx. Handle -OnClick to run a script on the server; use -FocusRipple to show a ripple on keyboard focus and -DisableRipple to remove it.',
        examples: [
            {
                title: 'Image buttons',
                description: 'Clickable pictures with a caption.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    foreach ($image in @(
        @{ title = 'Breakfast'; url = 'https://mui.com/static/images/buttons/breakfast.jpg' }
        @{ title = 'Burgers'; url = 'https://mui.com/static/images/buttons/burgers.jpg' }
        @{ title = 'Camera'; url = 'https://mui.com/static/images/buttons/camera.jpg' }
    )) {
        New-MUIButtonBase -FocusRipple -Sx @{ position = 'relative'; width = 200; height = 150; borderRadius = 1; overflow = 'hidden' } -OnClick {
            Show-MUISnackbar -Message 'You picked a picture.'
        } -Content {
            New-MUIBox -Sx @{ position = 'absolute'; inset = 0; backgroundSize = 'cover'; backgroundPosition = 'center 40%'; backgroundImage = "url($($image.url))" }
            New-MUITypography -Variant subtitle1 -Sx @{ position = 'relative'; color = 'common.white'; bgcolor = 'rgba(0, 0, 0, 0.4)'; px = 2; py = 1 } -Content $image.title
        }
    }
}`,
            },
            {
                title: 'Custom clickable surface',
                description: 'An icon and two lines of text that behave as a single button.',
                code: `New-MUIButtonBase -Sx @{ p = 2; gap = 2; border = '1px solid'; borderColor = 'divider'; borderRadius = 2; textAlign = 'left' } -OnClick {
    Show-MUISnackbar -Message 'Opening the inbox.'
} -Content {
    New-MUIIcon -Icon 'Inbox' -Color primary
    New-MUIBox -Content {
        New-MUITypography -Variant subtitle2 -Content 'Inbox'
        New-MUITypography -Variant body2 -Sx @{ color = 'text.secondary' } -Content '4 unread messages'
    }
}`,
            },
        ],
    },
    ButtonGroup: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI button group that groups related buttons together.',
        description: 'A button group places Button components side by side and gives them a shared -Variant, -Color and -Size. Use -Orientation vertical to stack the buttons and -FullWidth to fill the container; each button keeps its own -OnClick handler.',
        examples: [
            {
                title: 'Basic button group',
                description: 'Three contained buttons in a group.',
                code: `New-MUIButtonGroup -Variant contained -AriaLabel 'Basic button group' -Content {
    New-MUIButton -Content 'One'
    New-MUIButton -Content 'Two'
    New-MUIButton -Content 'Three'
}`,
            },
            {
                title: 'Variants',
                description: 'Outlined and text button groups.',
                code: `New-MUIStack -Spacing 2 -Content {
    New-MUIButtonGroup -Variant outlined -AriaLabel 'Outlined button group' -Content {
        New-MUIButton -Content 'One'
        New-MUIButton -Content 'Two'
        New-MUIButton -Content 'Three'
    }
    New-MUIButtonGroup -Variant text -AriaLabel 'Text button group' -Content {
        New-MUIButton -Content 'One'
        New-MUIButton -Content 'Two'
        New-MUIButton -Content 'Three'
    }
}`,
            },
            {
                title: 'Sizes and colors',
                description: 'Small and large groups and a secondary colored group.',
                code: `New-MUIStack -Spacing 2 -Sx @{ alignItems = 'flex-start' } -Content {
    New-MUIButtonGroup -Size small -AriaLabel 'Small button group' -Content {
        New-MUIButton -Content 'One'
        New-MUIButton -Content 'Two'
    }
    New-MUIButtonGroup -Size large -Color secondary -Variant contained -AriaLabel 'Large button group' -Content {
        New-MUIButton -Content 'One'
        New-MUIButton -Content 'Two'
    }
}`,
            },
            {
                title: 'Vertical group with server events',
                description: 'Each button of a vertical group updates a status message on the server.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
    New-MUIButtonGroup -Orientation vertical -Variant contained -AriaLabel 'Vertical button group' -Content {
        New-MUIButton -Content 'Start' -OnClick {
            Set-MUIComponent -Id 'buttonGroupEx4Status' -Content 'The service is starting.'
        }
        New-MUIButton -Content 'Stop' -OnClick {
            Set-MUIComponent -Id 'buttonGroupEx4Status' -Content 'The service is stopping.'
        }
        New-MUIButton -Content 'Restart' -OnClick {
            Set-MUIComponent -Id 'buttonGroupEx4Status' -Content 'The service is restarting.'
        }
    }
    New-MUITypography -Id 'buttonGroupEx4Status' -Content 'Choose an action.'
}`,
            },
        ],
    },
    Card: {
        category: 'Surfaces',
        synopsis: 'Creates a Material UI card that contains content and actions about a single subject.',
        description: 'Cards are surfaces that group related content and actions. Compose them from CardHeader, CardMedia, CardContent, CardActions and CardActionArea. Use -Variant outlined for a border instead of a shadow, -Raised for a stronger shadow and -Sx to set the size.',
        examples: [
            {
                title: 'Basic card',
                description: 'A card with text content and an action button.',
                code: `New-MUICard -Sx @{ minWidth = 275 } -Content {
    New-MUICardContent -Content {
        New-MUITypography -GutterBottom -Sx @{ color = 'text.secondary'; fontSize = 14 } -Content 'Word of the Day'
        New-MUITypography -Variant h5 -Component div -Content 'benevolent'
        New-MUITypography -Sx @{ color = 'text.secondary'; mb = 1.5 } -Content 'adjective'
        New-MUITypography -Variant body2 -Content 'well meaning and kindly. "a benevolent smile"'
    }
    New-MUICardActions -Content {
        New-MUIButton -Size small -Content 'Learn More' -OnClick {
            Show-MUISnackbar -Message 'benevolent: well meaning and kindly.'
        }
    }
}`,
            },
            {
                title: 'Media card',
                description: 'A card with an image, a description and actions.',
                code: `New-MUICard -Sx @{ maxWidth = 345 } -Content {
    New-MUICardMedia -Sx @{ height = 140 } -Image 'https://mui.com/static/images/cards/contemplative-reptile.jpg' -Title 'green iguana'
    New-MUICardContent -Content {
        New-MUITypography -GutterBottom -Variant h5 -Component div -Content 'Lizard'
        New-MUITypography -Variant body2 -Sx @{ color = 'text.secondary' } -Content 'Lizards are a widespread group of squamate reptiles, with over 6,000 species, ranging across all continents except Antarctica.'
    }
    New-MUICardActions -Content {
        New-MUIButton -Size small -Content 'Share'
        New-MUIButton -Size small -Content 'Learn More'
    }
}`,
            },
            {
                title: 'Outlined and raised',
                description: 'An outlined card next to a raised card.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUICard -Variant outlined -Sx @{ width = 200 } -Content {
        New-MUICardContent -Content 'Outlined card'
    }
    New-MUICard -Raised -Sx @{ width = 200 } -Content {
        New-MUICardContent -Content 'Raised card'
    }
}`,
            },
            {
                title: 'Complex interaction',
                description: 'A recipe card whose expand button shows the method with a Collapse controlled from the server.',
                code: `New-MUICard -Sx @{ maxWidth = 345 } -Content {
    New-MUICardHeader -Title 'Shrimp and Chorizo Paella' -Subheader 'September 14, 2016' -Avatar (
        New-MUIAvatar -AriaLabel 'recipe' -Sx @{ bgcolor = '#f44336' } -Content 'R'
    ) -Action (
        New-MUIIconButton -AriaLabel 'settings' -Content (New-MUIIcon -Icon 'MoreVert')
    )
    New-MUICardMedia -Component img -Sx @{ height = 194 } -Image 'https://mui.com/static/images/cards/paella.jpg' -Props @{ alt = 'Paella dish' }
    New-MUICardContent -Content {
        New-MUITypography -Variant body2 -Sx @{ color = 'text.secondary' } -Content 'This impressive paella is a perfect party dish and a fun meal to cook together with your guests.'
    }
    New-MUICardActions -DisableSpacing -Content {
        New-MUIIconButton -AriaLabel 'add to favorites' -Content (New-MUIIcon -Icon 'Favorite') -OnClick {
            Show-MUISnackbar -Message 'Added to favorites.'
        }
        New-MUIIconButton -AriaLabel 'share' -Content (New-MUIIcon -Icon 'Share')
        New-MUIIconButton -AriaLabel 'show more' -Sx @{ marginLeft = 'auto' } -Content (New-MUIIcon -Icon 'ExpandMore') -OnClick {
            $expanded = Get-MUIComponent -Id 'cardEx4Collapse' -Property in
            Set-MUIComponent -Id 'cardEx4Collapse' -Properties @{ in = -not $expanded }
        }
    }
    New-MUICollapse -Id 'cardEx4Collapse' -Timeout auto -UnmountOnExit -Content {
        New-MUICardContent -Content {
            New-MUITypography -Sx @{ mb = 2 } -Content 'Method:'
            New-MUITypography -Content 'Heat oil in a paella pan over medium-high heat. Add chicken, shrimp and chorizo, and cook, stirring occasionally until lightly browned, 6 to 8 minutes.'
        }
    }
}`,
            },
        ],
    },
    CardActionArea: {
        category: 'Surfaces',
        synopsis: 'Creates a Material UI card action area that makes the main content of a card clickable.',
        description: 'CardActionArea wraps the primary content of a Card, usually the media and the text, so that the whole area acts as a single button with a ripple. Handle -OnClick to run a script on the server and use -Disabled to turn the area off.',
        examples: [
            {
                title: 'Primary action',
                description: 'Clicking anywhere on the card runs a script on the server.',
                code: `New-MUICard -Sx @{ maxWidth = 345 } -Content {
    New-MUICardActionArea -OnClick { Show-MUISnackbar -Message 'You opened the lizard card.' } -Content {
        New-MUICardMedia -Component img -Sx @{ height = 140 } -Image 'https://mui.com/static/images/cards/contemplative-reptile.jpg' -Props @{ alt = 'green iguana' }
        New-MUICardContent -Content {
            New-MUITypography -GutterBottom -Variant h5 -Component div -Content 'Lizard'
            New-MUITypography -Variant body2 -Sx @{ color = 'text.secondary' } -Content 'Lizards are a widespread group of squamate reptiles, with over 6,000 species, ranging across all continents except Antarctica.'
        }
    }
}`,
            },
            {
                title: 'Action area with actions',
                description: 'A clickable area followed by a separate action button.',
                code: `New-MUICard -Sx @{ maxWidth = 345 } -Content {
    New-MUICardActionArea -OnClick { Show-MUISnackbar -Message 'Opening the article.' } -Content {
        New-MUICardMedia -Component img -Sx @{ height = 140 } -Image 'https://mui.com/static/images/cards/contemplative-reptile.jpg' -Props @{ alt = 'green iguana' }
        New-MUICardContent -Content {
            New-MUITypography -GutterBottom -Variant h5 -Component div -Content 'Lizard'
            New-MUITypography -Variant body2 -Sx @{ color = 'text.secondary' } -Content 'Lizards are a widespread group of squamate reptiles.'
        }
    }
    New-MUICardActions -Content {
        New-MUIButton -Size small -Color primary -Content 'Share' -OnClick { Show-MUISnackbar -Message 'Link copied.' -Severity success }
    }
}`,
            },
        ],
    },
    CardActions: {
        category: 'Surfaces',
        synopsis: 'Creates a Material UI card actions area for the buttons at the bottom of a card.',
        description: 'CardActions aligns buttons or icon buttons at the bottom of a Card, after its content. Use -DisableSpacing to remove the space between the actions.',
        examples: [
            {
                title: 'Card with actions',
                description: 'Two buttons at the bottom of a card.',
                code: `New-MUICard -Sx @{ maxWidth = 345 } -Content {
    New-MUICardContent -Content {
        New-MUITypography -Variant body2 -Content 'Would you like to subscribe to the newsletter?'
    }
    New-MUICardActions -Content {
        New-MUIButton -Size small -Content 'Not now'
        New-MUIButton -Size small -Variant contained -Content 'Subscribe' -OnClick {
            Show-MUISnackbar -Message 'Subscribed!' -Severity success
        }
    }
}`,
            },
            {
                title: 'Icon actions without spacing',
                description: 'Icon buttons placed next to each other with -DisableSpacing.',
                code: `New-MUICard -Sx @{ maxWidth = 345 } -Content {
    New-MUICardContent -Content {
        New-MUITypography -Variant body2 -Content 'Icon buttons without spacing between them.'
    }
    New-MUICardActions -DisableSpacing -Content {
        New-MUIIconButton -AriaLabel 'add to favorites' -Content (New-MUIIcon -Icon 'Favorite')
        New-MUIIconButton -AriaLabel 'share' -Content (New-MUIIcon -Icon 'Share')
    }
}`,
            },
        ],
    },
    CardContent: {
        category: 'Surfaces',
        synopsis: 'Creates the Material UI content section of a card.',
        description: 'CardContent adds padding around the main content of a Card, such as a title and a description. It can contain text or any other components.',
        examples: [
            {
                title: 'Card content',
                description: 'A title and a list of values generated on the server.',
                code: `New-MUICard -Variant outlined -Sx @{ maxWidth = 345 } -Content {
    New-MUICardContent -Content {
        New-MUITypography -Variant h5 -Component div -GutterBottom -Content 'Server status'
        foreach ($service in 'Web', 'Database', 'Scheduler') {
            New-MUITypography -Variant body2 -Sx @{ color = 'text.secondary' } -Content "$service is running"
        }
    }
}`,
            },
        ],
    },
    CardHeader: {
        category: 'Surfaces',
        synopsis: 'Creates the Material UI header of a card with a title, a subheader, an avatar and an action.',
        description: 'CardHeader displays a -Title and a -Subheader at the top of a Card, with an optional -Avatar on the left and an -Action, such as an icon button, on the right. Use -DisableTypography to pass your own components as the title and subheader.',
        examples: [
            {
                title: 'Header with avatar and action',
                description: 'A header with an image avatar and a settings button.',
                code: `New-MUICard -Sx @{ maxWidth = 345 } -Content {
    New-MUICardHeader -Title 'Remy Sharp' -Subheader 'Product designer' -Avatar (
        New-MUIAvatar -Alt 'Remy Sharp' -Src 'https://mui.com/static/images/avatar/1.jpg'
    ) -Action (
        New-MUIIconButton -AriaLabel 'settings' -Content (New-MUIIcon -Icon 'MoreVert') -OnClick {
            Show-MUISnackbar -Message 'Settings clicked'
        }
    )
    New-MUICardContent -Content {
        New-MUITypography -Variant body2 -Sx @{ color = 'text.secondary' } -Content 'Remy designs the components of this app.'
    }
}`,
            },
            {
                title: 'Custom title',
                description: 'With -DisableTypography the title and the subheader are components.',
                code: `New-MUICard -Variant outlined -Sx @{ maxWidth = 345 } -Content {
    New-MUICardHeader -DisableTypography -Title (New-MUITypography -Variant h6 -Color primary -Content 'Deployment') -Subheader (New-MUIChip -Label 'Succeeded' -Color success -Size small)
}`,
            },
        ],
    },
    CardMedia: {
        category: 'Surfaces',
        synopsis: 'Creates a Material UI card media element that displays an image in a card.',
        description: 'CardMedia shows an image as a background with -Image; set a height with -Sx, otherwise the image is not visible. Use -Component img with -Src to render a real image element, and pass the alternative text with -Props @{ alt = ... }.',
        examples: [
            {
                title: 'Background image',
                description: 'A card that shows an image above its content.',
                code: `New-MUICard -Sx @{ maxWidth = 345 } -Content {
    New-MUICardMedia -Sx @{ height = 140 } -Image 'https://mui.com/static/images/cards/contemplative-reptile.jpg' -Title 'green iguana'
    New-MUICardContent -Content {
        New-MUITypography -Variant h5 -Component div -Content 'Lizard'
    }
}`,
            },
            {
                title: 'Image element',
                description: 'An album cover rendered as an img element next to the card content.',
                code: `New-MUICard -Sx @{ display = 'flex'; maxWidth = 450 } -Content {
    New-MUICardContent -Sx @{ flex = '1 0 auto' } -Content {
        New-MUITypography -Variant h5 -Component div -Content 'Live From Space'
        New-MUITypography -Variant subtitle1 -Component div -Sx @{ color = 'text.secondary' } -Content 'Mac Miller'
    }
    New-MUICardMedia -Component img -Sx @{ width = 151 } -Src 'https://mui.com/static/images/cards/live-from-space.jpg' -Props @{ alt = 'Live from space album cover' }
}`,
            },
        ],
    },
    Checkbox: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI checkbox that lets the user select one or more items from a set or turn an option on or off.',
        description: 'Checkboxes keep their checked state in the browser. Use -DefaultChecked to start checked, -Disabled to lock them and -Indeterminate for a partially selected state, and wrap them in a FormControlLabel to add a label. Handle -OnChange to react on the server; $EventData holds the new checked state as a boolean.',
        examples: [
            {
                title: 'Basic checkboxes',
                description: 'Checked, unchecked, indeterminate and disabled checkboxes.',
                code: `New-MUIStack -Direction row -Content {
    New-MUICheckbox -DefaultChecked
    New-MUICheckbox
    New-MUICheckbox -Indeterminate
    New-MUICheckbox -Disabled
    New-MUICheckbox -Disabled -Checked
}`,
            },
            {
                title: 'Label',
                description: 'Checkboxes with labels in a form group.',
                code: `New-MUIFormGroup -Content {
    New-MUIFormControlLabel -Control (New-MUICheckbox -DefaultChecked) -Label 'Label'
    New-MUIFormControlLabel -Required -Control (New-MUICheckbox) -Label 'Required'
    New-MUIFormControlLabel -Disabled -Control (New-MUICheckbox) -Label 'Disabled'
}`,
            },
            {
                title: 'Size, color and icons',
                description: 'Small, default and large checkboxes, theme and custom colors, and custom icons.',
                code: `New-MUIStack -Content {
    New-MUIStack -Direction row -Sx @{ alignItems = 'center' } -Content {
        New-MUICheckbox -DefaultChecked -Size small
        New-MUICheckbox -DefaultChecked
        New-MUICheckbox -DefaultChecked -Sx @{ '& .MuiSvgIcon-root' = @{ fontSize = 28 } }
    }
    New-MUIStack -Direction row -Content {
        New-MUICheckbox -DefaultChecked -Color secondary
        New-MUICheckbox -DefaultChecked -Color success
        New-MUICheckbox -DefaultChecked -Color default
        New-MUICheckbox -DefaultChecked -Sx @{ color = '#e91e63'; '&.Mui-checked' = @{ color = '#e91e63' } }
    }
    New-MUIStack -Direction row -Content {
        New-MUICheckbox -Icon (New-MUIIcon -Icon 'FavoriteBorder') -CheckedIcon (New-MUIIcon -Icon 'Favorite')
        New-MUICheckbox -Icon (New-MUIIcon -Icon 'BookmarkBorder') -CheckedIcon (New-MUIIcon -Icon 'Bookmark')
    }
}`,
            },
            {
                title: 'React to changes',
                description: 'Shows a message when the checkbox changes and reads its state from a button.',
                code: `New-MUIStack -Spacing 2 -Sx @{ alignItems = 'flex-start' } -Content {
    New-MUIFormControlLabel -Label 'Send me notifications' -Control (New-MUICheckbox -Id 'checkboxEx4' -OnChange {
        if ($EventData) {
            Show-MUISnackbar -Message 'Notifications enabled' -Severity success
        }
        else {
            Show-MUISnackbar -Message 'Notifications disabled'
        }
    })
    New-MUIButton -Variant outlined -Content 'Read value' -OnClick {
        $checked = Get-MUIComponent -Id 'checkboxEx4' -Property checked
        Show-MUISnackbar -Message "Checked: $([bool]$checked)"
    }
}`,
            },
        ],
    },
    Chip: {
        category: 'Data display',
        synopsis: 'Creates a Material UI chip, a compact element that represents an input, an attribute or an action.',
        description: 'Chips display a short -Label, optionally with an -Avatar or an -Icon. Use -Variant outlined for a lighter style and -Color and -Size to change the appearance. Handle -OnClick to make the chip clickable and -OnDelete to show a delete icon; both run on the server.',
        examples: [
            {
                title: 'Basic chips',
                description: 'The filled and outlined variants.',
                code: `New-MUIStack -Direction row -Spacing 1 -Content {
    New-MUIChip -Label 'Chip Filled'
    New-MUIChip -Label 'Chip Outlined' -Variant outlined
}`,
            },
            {
                title: 'Clickable and deletable',
                description: 'Chips that run server scripts when clicked or deleted; the second one removes itself.',
                code: `New-MUIStack -Direction row -Spacing 1 -Content {
    New-MUIChip -Label 'Clickable' -OnClick { Show-MUISnackbar -Message 'You clicked the Chip.' }
    New-MUIChip -Id 'chipEx2' -Label 'Deletable' -Variant outlined -OnDelete { Remove-MUIComponent -Id 'chipEx2' }
    New-MUIChip -Label 'Custom delete icon' -DeleteIcon (New-MUIIcon -Icon 'Done') -OnClick {
        Show-MUISnackbar -Message 'You clicked the Chip.'
    } -OnDelete {
        Show-MUISnackbar -Message 'You clicked the delete icon.'
    }
}`,
            },
            {
                title: 'Avatars and icons',
                description: 'Chips with a letter avatar, an image avatar and an icon.',
                code: `New-MUIStack -Direction row -Spacing 1 -Content {
    New-MUIChip -Avatar (New-MUIAvatar -Content 'M') -Label 'Avatar'
    New-MUIChip -Avatar (New-MUIAvatar -Alt 'Natacha' -Src 'https://mui.com/static/images/avatar/1.jpg') -Label 'Avatar' -Variant outlined
    New-MUIChip -Icon (New-MUIIcon -Icon 'Face') -Label 'With icon'
}`,
            },
            {
                title: 'Colors and sizes',
                description: 'Theme colors and the small size.',
                code: `New-MUIStack -Spacing 1 -Content {
    New-MUIStack -Direction row -Spacing 1 -Content {
        New-MUIChip -Label 'primary' -Color primary
        New-MUIChip -Label 'success' -Color success
        New-MUIChip -Label 'error' -Color error -Variant outlined
    }
    New-MUIStack -Direction row -Spacing 1 -Content {
        New-MUIChip -Label 'Small' -Size small
        New-MUIChip -Label 'Small' -Size small -Variant outlined
    }
}`,
            },
        ],
    },
    CircularProgress: {
        category: 'Feedback',
        synopsis: 'Creates a Material UI circular progress indicator.',
        description: 'Circular progress indicators show that work is in progress. Without a value they spin indefinitely; use -Variant determinate with -Value (0 to 100) to show how much work is done, and update the value from the server with Set-MUIComponent. Use -Color, -Size and -Thickness to change the appearance and -EnableTrackSlot to draw the remaining track.',
        examples: [
            {
                title: 'Indeterminate',
                description: 'Spinners in several colors.',
                code: `New-MUIStack -Direction row -Spacing 2 -Content {
    New-MUICircularProgress
    New-MUICircularProgress -Color secondary
    New-MUICircularProgress -Color success
    New-MUICircularProgress -Color inherit
}`,
            },
            {
                title: 'Determinate and sizes',
                description: 'Fixed values with different sizes, thickness and a visible track.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
    New-MUICircularProgress -Variant determinate -Value 25 -Size 30
    New-MUICircularProgress -Variant determinate -Value 50
    New-MUICircularProgress -Variant determinate -Value 75 -Size 60 -Thickness 5
    New-MUICircularProgress -Variant determinate -Value 100 -Size 60 -EnableTrackSlot
}`,
            },
            {
                title: 'With label',
                description: 'The percentage is displayed in the center of the circle.',
                code: `New-MUIBox -Sx @{ position = 'relative'; display = 'inline-flex' } -Content {
    New-MUICircularProgress -Variant determinate -Value 60
    New-MUIBox -Sx @{ top = 0; left = 0; bottom = 0; right = 0; position = 'absolute'; display = 'flex'; alignItems = 'center'; justifyContent = 'center' } -Content {
        New-MUITypography -Variant caption -Component div -Sx @{ color = 'text.secondary' } -Content '60%'
    }
}`,
            },
            {
                title: 'Progress from the server',
                description: 'A server script advances the progress while it works.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center' } -Content {
    New-MUICircularProgress -Id 'circularProgressEx4' -Variant determinate -Value 0
    New-MUIButton -Variant contained -Content 'Start' -OnClick {
        foreach ($step in 0..10) {
            Set-MUIComponent -Id 'circularProgressEx4' -Properties @{ value = $step * 10 }
            Start-Sleep -Milliseconds 300
        }
        Show-MUISnackbar -Message 'Done!' -Severity success
    }
}`,
            },
        ],
    },
    ClickAwayListener: {
        category: 'Utils',
        synopsis: 'Creates a Material UI click-away listener that detects clicks outside of its child element.',
        description: 'ClickAwayListener wraps a single child component and runs -OnClickAway on the server when the user clicks anywhere outside of it. It is useful to close a dropdown or a panel. Use -MouseEvent and -TouchEvent to choose the events that are listened to, for example onMouseDown.',
        examples: [
            {
                title: 'Close a dropdown',
                description: 'The panel opens with the button and closes when you click outside of the box.',
                code: `New-MUIClickAwayListener -OnClickAway {
    Set-MUIComponent -Id 'clickAwayListenerEx1Panel' -Properties @{ in = $false }
} -Content {
    New-MUIBox -Sx @{ position = 'relative'; width = 250 } -Content {
        New-MUIButton -Variant outlined -Content 'Open menu dropdown' -OnClick {
            Set-MUIComponent -Id 'clickAwayListenerEx1Panel' -Properties @{ in = $true }
        }
        New-MUIFade -Id 'clickAwayListenerEx1Panel' -Content {
            New-MUIPaper -Sx @{ position = 'absolute'; top = 40; left = 0; right = 0; zIndex = 1; p = 1 } -Content 'Click me, I will stay visible until you click outside.'
        }
    }
}`,
            },
            {
                title: 'Leading edge',
                description: 'Listens to the mouse down event instead of the click event.',
                code: `New-MUIStack -Spacing 2 -Content {
    New-MUIClickAwayListener -MouseEvent onMouseDown -TouchEvent onTouchStart -OnClickAway {
        Set-MUIComponent -Id 'clickAwayListenerEx2Status' -Content 'You pressed the mouse outside of the box.'
    } -Content {
        New-MUIPaper -Variant outlined -Sx @{ p = 2; width = 250 } -OnClick {
            Set-MUIComponent -Id 'clickAwayListenerEx2Status' -Content 'You clicked inside of the box.'
        } -Content 'Click inside or outside of this box.'
    }
    New-MUITypography -Id 'clickAwayListenerEx2Status' -Content 'Waiting for a click.'
}`,
            },
        ],
    },
    Collapse: {
        category: 'Transitions',
        synopsis: 'Creates a Material UI collapse transition that expands its content vertically or horizontally.',
        description: 'Collapse shows its content with an expanding animation when -In is set and hides it when -In is cleared; toggle it from the server with Set-MUIComponent and the in property. Use -CollapsedSize to keep part of the content visible when collapsed and -Orientation horizontal to expand sideways.',
        examples: [
            {
                title: 'Basic collapse',
                description: 'A switch expands and collapses a paper.',
                code: `New-MUIStack -Spacing 2 -Content {
    New-MUIFormControlLabel -Label 'Show' -Control (New-MUISwitch -OnChange {
        Set-MUIComponent -Id 'collapseEx1' -Properties @{ in = $EventData }
    })
    New-MUICollapse -Id 'collapseEx1' -Content {
        New-MUIPaper -Elevation 4 -Sx @{ p = 2; width = 300 } -Content 'This content slides down when the switch is on.'
    }
}`,
            },
            {
                title: 'Collapsed size',
                description: 'Keeps the first lines visible and toggles the rest with a button.',
                code: `New-MUIStack -Spacing 1 -Sx @{ width = 300; alignItems = 'flex-start' } -Content {
    New-MUICollapse -Id 'collapseEx2' -CollapsedSize 48 -Content {
        New-MUITypography -Content 'PowerShell Universal lets you build web apps, REST APIs and automation with PowerShell. Collapse keeps the first two lines of this text visible and reveals the rest when it expands.'
    }
    New-MUIButton -Size small -Content 'Read more' -OnClick {
        $expanded = Get-MUIComponent -Id 'collapseEx2' -Property in
        Set-MUIComponent -Id 'collapseEx2' -Properties @{ in = -not $expanded }
    }
}`,
            },
            {
                title: 'Horizontal collapse',
                description: 'Expands the content from the left.',
                code: `New-MUIStack -Direction row -Spacing 2 -Sx @{ alignItems = 'center'; height = 100 } -Content {
    New-MUIFormControlLabel -Label 'Show' -Control (New-MUISwitch -OnChange {
        Set-MUIComponent -Id 'collapseEx3' -Properties @{ in = $EventData }
    })
    New-MUICollapse -Id 'collapseEx3' -Orientation horizontal -Content {
        New-MUIPaper -Elevation 4 -Sx @{ p = 2; width = 200 } -Content 'Slides in from the left.'
    }
}`,
            },
        ],
    },
    Container: {
        category: 'Layout',
        synopsis: 'Creates a Material UI container that centers its content horizontally.',
        description: 'The container is the most basic layout element: it centers the page content and adds padding on the sides. Use -MaxWidth (xs, sm, md, lg or xl) to limit its width, -Fixed to match the width of the current breakpoint and -DisableGutters to remove the padding.',
        examples: [
            {
                title: 'Fluid container',
                description: 'A container limited to the sm breakpoint.',
                code: `New-MUIContainer -MaxWidth sm -Content {
    New-MUIBox -Sx @{ bgcolor = '#cfe8fc'; height = 200 }
}`,
            },
            {
                title: 'Fixed container',
                description: 'The width of a fixed container follows the current breakpoint.',
                code: `New-MUIContainer -Fixed -Content {
    New-MUIBox -Sx @{ bgcolor = '#cfe8fc'; height = 200 }
}`,
            },
            {
                title: 'Without gutters',
                description: 'A container without padding on the sides.',
                code: `New-MUIContainer -MaxWidth md -DisableGutters -Content {
    New-MUIPaper -Variant outlined -Sx @{ p = 2 } -Content 'This container has no horizontal padding.'
}`,
            },
        ],
    },
    CssBaseline: {
        category: 'Utils',
        synopsis: 'Creates a Material UI CSS baseline that applies consistent base styles to the page.',
        description: 'CssBaseline removes the default browser margins and applies the theme background color and typography to the document. Add it once near the top of the page; use -EnableColorScheme to also set the color scheme of native elements such as scrollbars.',
        examples: [
            {
                title: 'Page baseline',
                description: 'Applies the baseline styles before the page content.',
                code: `New-MUIBox -Content {
    New-MUICssBaseline -EnableColorScheme
    New-MUIContainer -MaxWidth sm -Content {
        New-MUITypography -Variant h4 -GutterBottom -Content 'Consistent styles'
        New-MUITypography -Content 'The baseline removes the browser margins and applies the theme background and typography.'
    }
}`,
            },
        ],
    },
};
