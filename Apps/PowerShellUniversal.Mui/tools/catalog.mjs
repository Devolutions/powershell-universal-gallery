// Human-written documentation for the generated New-MUI* component cmdlets.
import part2 from './catalog/part2.mjs';
import part3 from './catalog/part3.mjs';
import part4 from './catalog/part4.mjs';
import part5 from './catalog/part5.mjs';
import part6 from './catalog/part6.mjs';

export const categories = ['Inputs', 'Data display', 'Feedback', 'Surfaces', 'Navigation', 'Layout', 'Utils', 'Transitions'];

export const catalog = {
    Accordion: {
        category: 'Surfaces',
        synopsis: 'Creates a Material UI accordion that shows and hides a section of content.',
        description: 'An accordion is a lightweight container that expands to reveal details and collapses to save space. Place an AccordionSummary (the clickable header) and an AccordionDetails (the body) inside it. Use -DefaultExpanded to start expanded, -Disabled to lock it and -OnChange to react on the server; $EventData holds the new expanded state.',
        examples: [
            {
                title: 'Basic accordion',
                description: 'Two accordions with an expand icon in the summary.',
                code: `New-MUIBox -Content {
    New-MUIAccordion -Content {
        New-MUIAccordionSummary -ExpandIcon (New-MUIIcon -Icon 'ExpandMore') -Content {
            New-MUITypography -Content 'Accordion 1'
        }
        New-MUIAccordionDetails -Content {
            New-MUITypography -Content 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse malesuada lacus ex.'
        }
    }
    New-MUIAccordion -Content {
        New-MUIAccordionSummary -ExpandIcon (New-MUIIcon -Icon 'ExpandMore') -Content {
            New-MUITypography -Content 'Accordion 2'
        }
        New-MUIAccordionDetails -Content {
            New-MUITypography -Content 'Sit amet blandit leo lobortis eget.'
        }
    }
}`,
            },
            {
                title: 'Expanded by default and disabled',
                description: 'The first accordion starts open and the second one cannot be expanded.',
                code: `New-MUIBox -Content {
    New-MUIAccordion -DefaultExpanded -Content {
        New-MUIAccordionSummary -ExpandIcon (New-MUIIcon -Icon 'ExpandMore') -Content 'Expanded by default'
        New-MUIAccordionDetails -Content 'This section is visible when the page loads.'
    }
    New-MUIAccordion -Disabled -Content {
        New-MUIAccordionSummary -ExpandIcon (New-MUIIcon -Icon 'ExpandMore') -Content 'Disabled accordion'
        New-MUIAccordionDetails -Content 'You cannot see this.'
    }
}`,
            },
            {
                title: 'React to expansion',
                description: 'Runs a script block on the server each time the accordion opens or closes.',
                code: `New-MUIAccordion -Id 'accordionEx3' -OnChange {
    if ($EventData) {
        Show-MUISnackbar -Message 'The accordion was expanded.' -Severity info
    }
    else {
        Show-MUISnackbar -Message 'The accordion was collapsed.'
    }
} -Content {
    New-MUIAccordionSummary -ExpandIcon (New-MUIIcon -Icon 'ExpandMore') -Content 'Server events'
    New-MUIAccordionDetails -Content 'Collapse me to raise another event.'
}`,
            },
            {
                title: 'Outlined accordion',
                description: 'An outlined, square accordion without gutters.',
                code: `New-MUIAccordion -Variant outlined -Square -DisableGutters -Content {
    New-MUIAccordionSummary -ExpandIcon (New-MUIIcon -Icon 'ExpandMore') -Content 'Outlined'
    New-MUIAccordionDetails -Content 'The outlined variant draws a border instead of a shadow.'
}`,
            },
        ],
    },
    AccordionActions: {
        category: 'Surfaces',
        synopsis: 'Creates a Material UI accordion actions area for buttons at the bottom of an accordion.',
        description: 'AccordionActions aligns buttons at the bottom of an expanded Accordion, after the AccordionDetails. Use -DisableSpacing to remove the space between the actions.',
        examples: [
            {
                title: 'Accordion with actions',
                description: 'Cancel and Agree buttons below the accordion details.',
                code: `New-MUIAccordion -DefaultExpanded -Content {
    New-MUIAccordionSummary -ExpandIcon (New-MUIIcon -Icon 'ExpandMore') -Content 'Terms of service'
    New-MUIAccordionDetails -Content 'Do you agree with the terms of service?'
    New-MUIAccordionActions -Content {
        New-MUIButton -Content 'Cancel' -OnClick { Show-MUISnackbar -Message 'Cancelled' }
        New-MUIButton -Content 'Agree' -OnClick { Show-MUISnackbar -Message 'Thank you!' -Severity success }
    }
}`,
            },
        ],
    },
    AccordionDetails: {
        category: 'Surfaces',
        synopsis: 'Creates the Material UI details section of an accordion.',
        description: 'AccordionDetails holds the content that appears when an Accordion is expanded. It can contain text or any other components.',
        examples: [
            {
                title: 'Rich details',
                description: 'Accordion details that contain a list of chips.',
                code: `New-MUIAccordion -Content {
    New-MUIAccordionSummary -ExpandIcon (New-MUIIcon -Icon 'ExpandMore') -Content 'Tags'
    New-MUIAccordionDetails -Content {
        New-MUIStack -Direction row -Spacing 1 -Content {
            New-MUIChip -Label 'PowerShell'
            New-MUIChip -Label 'Automation'
            New-MUIChip -Label 'Material UI' -Color primary
        }
    }
}`,
            },
        ],
    },
    AccordionSummary: {
        category: 'Surfaces',
        synopsis: 'Creates the Material UI summary (header) of an accordion.',
        description: 'AccordionSummary is the clickable header of an Accordion. Use -ExpandIcon to show an icon that rotates when the accordion expands.',
        examples: [
            {
                title: 'Summary with an expand icon',
                description: 'A summary that shows a title and a secondary text.',
                code: `New-MUIAccordion -Content {
    New-MUIAccordionSummary -ExpandIcon (New-MUIIcon -Icon 'ExpandMore') -Content {
        New-MUITypography -Content 'General settings' -Sx @{ width = '33%'; flexShrink = 0 }
        New-MUITypography -Content 'I am an accordion' -Sx @{ color = 'text.secondary' }
    }
    New-MUIAccordionDetails -Content 'Settings go here.'
}`,
            },
        ],
    },
    Alert: {
        category: 'Feedback',
        synopsis: 'Creates a Material UI alert that displays a short, important message.',
        description: 'Alerts display brief messages that attract attention without interrupting the user. Use -Severity to choose between success, info, warning and error, and -Variant to switch between standard, filled and outlined styles. Use -Action to add buttons and -OnClose to show a close button.',
        examples: [
            {
                title: 'Severities',
                description: 'The four severity levels.',
                code: `New-MUIStack -Spacing 2 -Sx @{ width = '100%' } -Content {
    New-MUIAlert -Severity success -Content 'This is a success alert.'
    New-MUIAlert -Severity info -Content 'This is an info alert.'
    New-MUIAlert -Severity warning -Content 'This is a warning alert.'
    New-MUIAlert -Severity error -Content 'This is an error alert.'
}`,
            },
            {
                title: 'Filled and outlined',
                description: 'Alerts with the filled and outlined variants.',
                code: `New-MUIStack -Spacing 2 -Content {
    New-MUIAlert -Variant filled -Severity success -Content 'This is a filled success alert.'
    New-MUIAlert -Variant outlined -Severity warning -Content 'This is an outlined warning alert.'
}`,
            },
            {
                title: 'Actions',
                description: 'An alert with an action button and another one that can be closed.',
                code: `New-MUIStack -Spacing 2 -Content {
    New-MUIAlert -Action (New-MUIButton -Content 'UNDO' -Color inherit -Size small -OnClick {
        Show-MUISnackbar -Message 'Undone'
    }) -Content 'This alert has an action.'
    New-MUIAlert -Id 'alertEx3Close' -OnClose {
        Remove-MUIComponent -Id 'alertEx3Close'
    } -Content 'Close me with the button on the right.'
}`,
            },
            {
                title: 'Custom icon',
                description: 'Replaces the default severity icon.',
                code: `New-MUIAlert -Icon (New-MUIIcon -Icon 'Check' -FontSize inherit) -Severity success -Content 'Here is a gentle confirmation that your action was successful.'`,
            },
        ],
    },
    AlertTitle: {
        category: 'Feedback',
        synopsis: 'Creates a Material UI alert title.',
        description: 'AlertTitle displays a bold title above the message of an Alert. Place it first inside the Alert content.',
        examples: [
            {
                title: 'Alert with a title',
                description: 'Error and success alerts with titles.',
                code: `New-MUIStack -Spacing 2 -Content {
    New-MUIAlert -Severity error -Content {
        New-MUIAlertTitle -Content 'Error'
        'The job failed to start.'
    }
    New-MUIAlert -Severity success -Content {
        New-MUIAlertTitle -Content 'Success'
        'The job completed successfully.'
    }
}`,
            },
        ],
    },
    AppBar: {
        category: 'Surfaces',
        synopsis: 'Creates a Material UI app bar that displays information and actions for the current screen.',
        description: 'The app bar is the top bar of an application and usually contains a Toolbar with a title, a menu button and actions. Use -Position static inside a page so it scrolls with the content, and -Color to change its color.',
        examples: [
            {
                title: 'Basic app bar',
                description: 'A title, a menu button and a login button.',
                code: `New-MUIBox -Sx @{ flexGrow = 1 } -Content {
    New-MUIAppBar -Position static -Content {
        New-MUIToolbar -Content {
            New-MUIIconButton -Size large -Edge start -Color inherit -AriaLabel 'menu' -Sx @{ mr = 2 } -Content {
                New-MUIIcon -Icon 'Menu'
            }
            New-MUITypography -Variant h6 -Component div -Sx @{ flexGrow = 1 } -Content 'News'
            New-MUIButton -Color inherit -Content 'Login' -OnClick { Show-MUISnackbar -Message 'Login clicked' }
        }
    }
}`,
            },
            {
                title: 'Colors',
                description: 'Secondary and default colored app bars.',
                code: `New-MUIStack -Spacing 2 -Content {
    New-MUIAppBar -Position static -Color secondary -Content {
        New-MUIToolbar -Content { New-MUITypography -Variant h6 -Content 'Secondary' }
    }
    New-MUIAppBar -Position static -Color default -Content {
        New-MUIToolbar -Content { New-MUITypography -Variant h6 -Content 'Default' }
    }
}`,
            },
            {
                title: 'Dense app bar',
                description: 'An app bar with a dense toolbar.',
                code: `New-MUIAppBar -Position static -Content {
    New-MUIToolbar -Variant dense -Content {
        New-MUITypography -Variant h6 -Color inherit -Component div -Content 'Photos'
    }
}`,
            },
        ],
    },
    Autocomplete: {
        category: 'Inputs',
        synopsis: 'Creates a Material UI autocomplete text input with a list of suggested options.',
        description: 'The autocomplete is a text input enhanced by a panel of suggested options. Pass the choices with -Options (strings or hashtables with a label key) and the input label with -Label. Use -Multiple to select several values and -FreeSolo to accept any text; -OnChange receives the selected value in $EventData.',
        examples: [
            {
                title: 'Combo box',
                description: 'Select one value from a list of strings.',
                code: `New-MUIAutocomplete -Id 'autocompleteEx1' -Label 'Movie' -Sx @{ width = 300 } -Options @(
    'The Shawshank Redemption', 'The Godfather', 'The Dark Knight', 'Pulp Fiction', 'Fight Club'
) -OnChange {
    Show-MUISnackbar -Message "You selected $EventData"
}`,
            },
            {
                title: 'Objects as options',
                description: 'Options with a label are grouped by their first letter.',
                code: `New-MUIAutocomplete -Label 'Language' -Sx @{ width = 300 } -Options @(
    @{ label = 'C#'; year = 2000 }
    @{ label = 'JavaScript'; year = 1995 }
    @{ label = 'PowerShell'; year = 2006 }
    @{ label = 'Python'; year = 1991 }
) -GroupBy (New-MUIFunction -Script '(option) => option.label[0]') -OnChange {
    Show-MUISnackbar -Message "Released in $($EventData.year)"
}`,
            },
            {
                title: 'Multiple values',
                description: 'Select several tags and read them with Get-MUIComponent.',
                code: `New-MUIStack -Spacing 2 -Sx @{ width = 400 } -Content {
    New-MUIAutocomplete -Id 'autocompleteEx3' -Multiple -FilterSelectedOptions -Label 'Tags' -Placeholder 'Favorites' -Options @(
        'Automation', 'Reporting', 'Security', 'Monitoring', 'Inventory'
    ) -DefaultValue @('Automation')
    New-MUIButton -Variant contained -Content 'Show tags' -OnClick {
        $tags = Get-MUIComponent -Id 'autocompleteEx3' -Property value
        Show-MUISnackbar -Message ($tags -join ', ')
    }
}`,
            },
            {
                title: 'Free solo',
                description: 'Accepts values that are not in the list of options.',
                code: `New-MUIAutocomplete -FreeSolo -Label 'Computer name' -HelperText 'Type any name or pick a suggestion.' -Sx @{ width = 300 } -Options @('SERVER01', 'SERVER02', 'WORKSTATION01') -OnChange {
    Show-MUISnackbar -Message "Connecting to $EventData"
}`,
            },
        ],
    },
    ...part2,
    ...part3,
    ...part4,
    ...part5,
    ...part6,
};
