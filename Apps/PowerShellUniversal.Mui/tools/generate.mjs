// Generates the New-MUI* component cmdlets, their metadata, the docs catalog and the manifest export list
// from the TypeScript declarations of @mui/material. Run with `npm run generate` after upgrading MUI.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { extractProps } from './extract.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const componentsDirectory = path.join(root, 'Public', 'Components');
const dataDirectory = path.join(root, 'Data');
const privateDirectory = path.join(root, 'Private');

// Every MUI Material component exposed as a cmdlet. MUI X is intentionally excluded (commercially licensed packages).
const components = [
    'Accordion', 'AccordionActions', 'AccordionDetails', 'AccordionSummary', 'Alert', 'AlertTitle', 'AppBar', 'Autocomplete',
    'Avatar', 'AvatarGroup', 'Backdrop', 'Badge', 'BottomNavigation', 'BottomNavigationAction', 'Box', 'Breadcrumbs', 'Button',
    'ButtonBase', 'ButtonGroup', 'Card', 'CardActionArea', 'CardActions', 'CardContent', 'CardHeader', 'CardMedia', 'Checkbox',
    'Chip', 'CircularProgress', 'ClickAwayListener', 'Collapse', 'Container', 'CssBaseline', 'Dialog', 'DialogActions',
    'DialogContent', 'DialogContentText', 'DialogTitle', 'Divider', 'Drawer', 'Fab', 'Fade', 'FilledInput', 'FormControl',
    'FormControlLabel', 'FormGroup', 'FormHelperText', 'FormLabel', 'GlobalStyles', 'Grid', 'Grow', 'Icon', 'IconButton',
    'ImageList', 'ImageListItem', 'ImageListItemBar', 'Input', 'InputAdornment', 'InputBase', 'InputLabel', 'LinearProgress',
    'Link', 'List', 'ListItem', 'ListItemAvatar', 'ListItemButton', 'ListItemIcon', 'ListItemSecondaryAction', 'ListItemText',
    'ListSubheader', 'Menu', 'MenuItem', 'MenuList', 'MobileStepper', 'Modal', 'NativeSelect', 'OutlinedInput', 'Pagination',
    'PaginationItem', 'Paper', 'Popover', 'Popper', 'Portal', 'Radio', 'RadioGroup', 'Rating', 'ScopedCssBaseline', 'Select',
    'Skeleton', 'Slide', 'Slider', 'Snackbar', 'SnackbarContent', 'SpeedDial', 'SpeedDialAction', 'SpeedDialIcon', 'Stack',
    'Step', 'StepButton', 'StepConnector', 'StepContent', 'StepIcon', 'StepLabel', 'Stepper', 'SvgIcon', 'SwipeableDrawer',
    'Switch', 'Tab', 'Table', 'TableBody', 'TableCell', 'TableContainer', 'TableFooter', 'TableHead', 'TablePagination',
    'TableRow', 'TableSortLabel', 'Tabs', 'TextareaAutosize', 'TextField', 'ToggleButton', 'ToggleButtonGroup', 'Toolbar',
    'Tooltip', 'Typography', 'Zoom',
];

// MUI's Icon renders an icon-font ligature; New-MUIIcon is reserved for the friendlier @mui/icons-material wrapper.
const nouns = { Icon: 'FontIcon' };

const aliases = { TextField: ['New-MUITextbox'] };

const propTypes = {
    Autocomplete: 'M.AutocompleteProps<any, boolean, boolean, boolean>',
    Select: 'M.SelectProps<any>',
};

// Components whose children the client renders itself, or that do not accept children.
const noContent = new Set([
    'Autocomplete', 'Checkbox', 'CircularProgress', 'FilledInput', 'FormControlLabel', 'Input', 'InputBase', 'LinearProgress',
    'MobileStepper', 'OutlinedInput', 'Pagination', 'Radio', 'SnackbarContent', 'SpeedDialAction', 'SpeedDialIcon',
    'StepConnector', 'StepIcon', 'Switch', 'TablePagination', 'TextareaAutosize', 'GlobalStyles',
]);

const skippedProps = new Set(['TypographyClasses', 'PopoverClasses', 'renderInput']);

const extraProps = {
    Autocomplete: [
        { name: 'label', kind: 'node', description: 'The label of the text field that the autocomplete renders.' },
        { name: 'placeholder', kind: 'string', description: 'The placeholder of the text field that the autocomplete renders.' },
        { name: 'helperText', kind: 'node', description: 'The helper text of the text field that the autocomplete renders.' },
        { name: 'error', kind: 'switch', description: 'If set, the text field that the autocomplete renders is displayed in an error state.' },
        { name: 'required', kind: 'switch', description: 'If set, the text field that the autocomplete renders is marked as required.' },
        { name: 'textFieldProps', kind: 'hashtable', description: 'Props applied to the TextField that the autocomplete renders, for example @{ variant = \'filled\' }.' },
        { name: 'renderInput', kind: 'function', description: 'Replaces the default TextField. A JavaScript function created with New-MUIFunction that receives the input params and returns an element.' },
    ],
    TextareaAutosize: [
        { name: 'value', kind: 'string', description: 'The value of the textarea.' },
        { name: 'defaultValue', kind: 'string', description: 'The initial value of the textarea.' },
        { name: 'onChange', kind: 'event', description: 'Runs when the value changes. $EventData contains the new value.' },
        { name: 'disabled', kind: 'switch', description: 'If set, the textarea is disabled.' },
        { name: 'readOnly', kind: 'switch', description: 'If set, the textarea is read-only.' },
        { name: 'required', kind: 'switch', description: 'If set, the textarea is required.' },
        { name: 'name', kind: 'string', description: 'The name of the textarea.' },
    ],
};

const iconVariants = ['Filled', 'Outlined', 'Rounded', 'TwoTone', 'Sharp'];

const reservedNames = new Set([
    'verbose', 'debug', 'erroraction', 'warningaction', 'informationaction', 'progressaction', 'errorvariable',
    'warningvariable', 'informationvariable', 'outvariable', 'outbuffer', 'pipelinevariable', 'whatif', 'confirm',
    'id', 'props', 'content', 'text', 'children',
]);

// Only the first character of each dash-separated part changes, so aria-describedby becomes AriaDescribedby.
function toParameterName(prop) {
    return prop.split('-').map((part) => part[0].toUpperCase() + part.slice(1)).join('');
}

function toKebab(name) {
    return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function psString(value) {
    return `'${String(value).replace(/'/g, "''")}'`;
}

// Text that ends up inside a <# #> help block.
function helpText(value) {
    return String(value ?? '')
        .replace(/\{@link ([^}]+)\}/g, '$1')
        .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '$1 ($2)')
        .replace(/\(\/material-ui\//g, '(https://mui.com/material-ui/')
        .replace(/<#/g, '< #')
        .replace(/#>/g, '# >')
        .replace(/\r/g, '')
        .trim();
}

function indent(text, prefix = '    ') {
    return text.split('\n').map((line) => (line.length > 0 ? prefix + line : '')).join('\n');
}

function metadataKind(kind) {
    switch (kind) {
        case 'event': return 'event';
        case 'element': return 'element';
        case 'node': return 'node';
        case 'function': return 'function';
        default: return 'value';
    }
}

function parameterType(prop) {
    switch (prop.kind) {
        case 'switch': return '[Switch]';
        case 'number': return '[double]';
        case 'hashtable': return '[hashtable]';
        case 'event': return '[Endpoint]';
        case 'element':
        case 'component':
        case 'string':
        case 'enum': return '[string]';
        default: return '[object]';
    }
}

const kindHelp = {
    event: 'A script block that runs on the server when the event fires. $EventData contains the event value (for example the new value of an input, or $null for a click).',
    element: 'The Id of the component to anchor to.',
    node: 'Accepts a string, a component created by a New-MUI* cmdlet, a script block that outputs components, or an array of these.',
    function: 'Accepts JavaScript created with New-MUIFunction, or JavaScript function source text.',
    hashtable: 'A hashtable whose keys use the JavaScript (camelCase) names.',
    component: 'The root element: an HTML tag name such as \'div\' or \'span\', or a Material UI component name such as \'Paper\'.',
};

// Native DOM props carry no JSDoc in MUI's declarations.
const domDescriptions = {
    onClick: 'Runs when the component is clicked.',
    onDoubleClick: 'Runs when the component is double-clicked.',
    onContextMenu: 'Runs when the context menu of the component is requested.',
    onMouseEnter: 'Runs when the pointer enters the component.',
    onMouseLeave: 'Runs when the pointer leaves the component.',
    onKeyDown: 'Runs when a key is pressed. $EventData contains key, code, altKey, ctrlKey, shiftKey and metaKey.',
    onKeyUp: 'Runs when a key is released. $EventData contains key, code, altKey, ctrlKey, shiftKey and metaKey.',
    onFocus: 'Runs when the component receives focus.',
    onBlur: 'Runs when the component loses focus.',
    style: 'Inline CSS styles, for example @{ color = \'red\'; marginTop = \'8px\' }.',
    className: 'A CSS class name applied to the root element.',
    title: 'Advisory text shown as a native tooltip.',
    href: 'The URL to link to. When set, the component renders as a link.',
    target: 'Where to open the linked URL, for example _blank.',
    download: 'Prompts the browser to download the linked URL instead of navigating to it.',
    tabIndex: 'The position of the element in the keyboard navigation order.',
    role: 'The ARIA role of the element.',
    'aria-label': 'A label for assistive technologies.',
    'aria-labelledby': 'The Id of the element that labels this element for assistive technologies.',
    'aria-describedby': 'The Id of the element that describes this element for assistive technologies.',
    src: 'The URL of the image.',
    alt: 'Alternative text for the image.',
    placeholder: 'Text shown while the input is empty.',
    autoFocus: 'If set, the element receives focus when it is rendered.',
    htmlFor: 'The Id of the form control that this label describes.',
    rel: 'The relationship of the linked URL to the page, for example noopener.',
    value: 'The value of the element. Select uses the value of the selected MenuItem.',
    name: 'The name of the element, used when a form is submitted.',
    type: 'The type of the element, for example submit or button.',
    component: 'The component used for the root node.',
};

function parameterHelp(prop) {
    const lines = [];
    let description = helpText(prop.description);
    if (description.length === 0) description = domDescriptions[prop.name] ?? `Sets the ${prop.name} prop.`;
    if (prop.kind === 'switch') description = description.replace(/If `true`/g, 'If set');
    lines.push(description);
    if (prop.kind === 'event' && description.includes('$EventData')) {
        lines.push('A script block that runs on the server when the event fires.');
    } else if (kindHelp[prop.kind]) {
        lines.push(kindHelp[prop.kind]);
    }
    if (prop.kind === 'node' && prop.acceptsFunction) {
        lines.push('Also accepts JavaScript created with New-MUIFunction, which is called in the browser.');
    }
    if (prop.kind === 'object' && prop.name === 'sx') {
        lines.push('A hashtable of style rules with access to the theme, for example @{ p = 2; bgcolor = \'primary.main\' }.');
    }
    if (prop.values) lines.push(`Valid values: ${prop.values.join(', ')}.`);
    if (prop.suggestions) lines.push(`Suggested values: ${prop.suggestions.join(', ')}.`);
    if (prop.default !== undefined && prop.default !== '') lines.push(`Default: ${helpText(prop.default)}.`);
    return lines.join('\n');
}

function exampleCode(code) {
    const lines = code.replace(/\r/g, '').split('\n').filter((line) => line.trim().length > 0);
    return lines.map((line, index) => (index === 0 ? `PS > ${line}` : line)).join('\n');
}

function buildParameters(component, info) {
    const used = new Set();
    const parameters = [];
    // Props declared by the component win over HTML attributes with the same parameter name (SpeedDial ariaLabel vs aria-label).
    const props = [...info.props, ...(extraProps[component] ?? [])]
        .filter((prop) => !skippedProps.has(prop.name) || (extraProps[component] ?? []).includes(prop))
        .sort((a, b) => Number(a.name.includes('-')) - Number(b.name.includes('-')));

    for (const prop of props) {
        let name = toParameterName(prop.name);
        if (reservedNames.has(name.toLowerCase())) name = `${name}Prop`;
        if (used.has(name.toLowerCase())) continue;
        used.add(name.toLowerCase());
        parameters.push({ ...prop, parameter: name });
    }

    parameters.sort((a, b) => a.parameter.localeCompare(b.parameter));
    return parameters;
}

function renderParameter(parameter, position) {
    const attributes = [];
    if (position !== undefined) {
        attributes.push(`[Parameter(Position = ${position}${parameter.mandatory ? ', Mandatory' : ''})]`);
    }
    else if (parameter.mandatory) {
        attributes.push('[Parameter(Mandatory)]');
    }

    // Color, variant and size accept theme-defined values, so they only suggest the built-in ones.
    if (parameter.kind === 'enum' && (parameter.strict || !['color', 'variant', 'size'].includes(parameter.name))) {
        attributes.push(`[ValidateSet(${parameter.values.map(psString).join(', ')})]`);
    }
    else {
        const completions = parameter.values ?? parameter.suggestions;
        if (completions && completions.length > 0) {
            attributes.push(`[ArgumentCompleter({ param($Command, $Parameter, $Word) ${completions.map(psString).join(', ')} | Where-Object { $_ -like "$Word*" } })]`);
        }
    }

    if (parameter.completer) attributes.push(parameter.completer);
    return [...attributes, `${parameterType(parameter)}$${parameter.parameter}`].map((line) => `        ${line}`).join('\n');
}

function renderFunction(spec) {
    const { cmdlet, noun, component, parameters, hasContent, catalogEntry, link, positional } = spec;
    const synopsis = catalogEntry?.synopsis ?? `Creates a Material UI ${component} component.`;
    const description = catalogEntry?.description ?? `Renders the Material UI ${component} component.`;
    const help = [];
    help.push('.SYNOPSIS', synopsis, '');
    help.push('.DESCRIPTION', helpText(description), '',
        'Every documented prop of the component is available as a parameter. Use -Props to set any other prop.',
        'Script block parameters run on the server; $EventData contains the event value.', '');

    if (hasContent) {
        help.push('.PARAMETER Content',
            'The children of the component: a string, a component created by a New-MUI* cmdlet, a script block that outputs components, or an array of these.', '');
    }

    for (const parameter of parameters) {
        help.push(`.PARAMETER ${parameter.parameter}`, parameterHelp(parameter), '');
    }

    help.push('.PARAMETER Id',
        'The Id of the component. Use it to target the component with Set-MUIComponent, Get-MUIComponent and the other component cmdlets. A random Id is generated when it is not set.', '');
    help.push('.PARAMETER Props',
        'Additional props, keyed by their JavaScript (camelCase) names. Values set here override the named parameters.', '');

    const examples = catalogEntry?.examples ?? [];
    for (const example of examples) {
        help.push('.EXAMPLE', exampleCode(example.code), '', helpText(`${example.title}. ${example.description ?? ''}`.trim()), '');
    }

    if (examples.length === 0) {
        help.push('.EXAMPLE', `PS > ${cmdlet}${hasContent ? " -Content 'Content'" : ''}`, '', `Creates a ${component}.`, '');
    }

    help.push('.OUTPUTS', 'System.Collections.Hashtable', 'A component description that the PowerShellUniversal.Mui client renders.', '');
    help.push('.LINK', link, '');
    help.push('.LINK', 'Set-MUIComponent');

    const params = [];
    let position = 0;
    if (hasContent) {
        params.push(`        [Parameter(Position = ${position++})]\n        [Alias('Text', 'Children')]\n        [object]$Content`);
    }

    for (const parameter of parameters) {
        params.push(renderParameter(parameter, positional?.includes(parameter.name) ? position++ : undefined));
    }

    params.push('        [string]$Id = [Guid]::NewGuid().ToString()');
    params.push('        [hashtable]$Props');

    const aliasLines = (aliases[component] ?? []).length > 0
        ? `    [Alias(${aliases[component].map(psString).join(', ')})]\n`
        : '';

    return `# <auto-generated>
# Generated by tools/generate.mjs from the @mui/material type declarations. Do not edit; run \`npm run generate\` instead.
# </auto-generated>
function ${cmdlet} {
    <#
${indent(help.join('\n').trimEnd())}
    #>
    [CmdletBinding()]
${aliasLines}    [OutputType([hashtable])]
    param(
${params.join(',\n')}
    )

    New-MUIComponentDescriptor -Name ${psString(noun)} -Id $Id -Parameters $PSBoundParameters -Cmdlet $PSCmdlet
}
`;
}

function renderMetadata(specs) {
    const lines = [
        '# <auto-generated>',
        '# Generated by tools/generate.mjs from the @mui/material type declarations. Do not edit; run `npm run generate` instead.',
        '# </auto-generated>',
        '# Maps each New-MUI* parameter to its prop name and conversion kind.',
        '$Script:MUIComponents = @{',
    ];

    for (const spec of specs) {
        lines.push(`    ${psString(spec.noun)} = @{`);
        lines.push(`        Component = ${psString(spec.clientComponent)}`);
        lines.push('        Parameters = @{');
        for (const parameter of spec.parameters) {
            lines.push(`            ${psString(parameter.parameter)} = @(${psString(parameter.name)}, ${psString(metadataKind(parameter.kind))})`);
        }
        lines.push('        }');
        lines.push('        EnumValues = @{');
        for (const parameter of spec.parameters.filter((item) => item.kind === 'enum' && item.values?.length > 0)) {
            lines.push(`            ${psString(parameter.parameter)} = @(${parameter.values.map(psString).join(', ')})`);
        }
        lines.push('        }');
        lines.push('    }');
    }

    lines.push('}', '');
    return lines.join('\n');
}

function readIconNames() {
    const directory = path.join(root, 'node_modules', '@mui', 'icons-material');
    const suffixes = iconVariants.filter((variant) => variant !== 'Filled');
    const names = fs.readdirSync(directory)
        .filter((file) => /^[A-Z][A-Za-z0-9]*\.mjs$/.test(file))
        .map((file) => file.slice(0, -4));
    const all = new Set(names);
    // A name is a base icon unless it is another icon's variant.
    return names.filter((name) => {
        const suffix = suffixes.find((item) => name.endsWith(item));
        return !suffix || !all.has(name.slice(0, -suffix.length));
    }).sort();
}

function collectExports() {
    const functions = new Set();
    const aliasNames = new Set();
    const walk = (directory) => {
        for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
            const fullPath = path.join(directory, entry.name);
            if (entry.isDirectory()) {
                walk(fullPath);
                continue;
            }
            if (!entry.name.endsWith('.ps1')) continue;
            const source = fs.readFileSync(fullPath, 'utf8');
            for (const match of source.matchAll(/^function\s+([A-Za-z]+-MUI[A-Za-z]+)/gm)) functions.add(match[1]);
            // Function aliases sit at the function's indentation; parameter aliases are indented further.
            for (const match of source.matchAll(/^ {4}\[Alias\(([^)]*)\)\]/gm)) {
                for (const name of match[1].matchAll(/'([^']+)'/g)) {
                    if (/^[A-Za-z]+-MUI/.test(name[1])) aliasNames.add(name[1]);
                }
            }
        }
    };
    walk(path.join(root, 'Public'));
    return { functions: [...functions].sort(), aliases: [...aliasNames].sort() };
}

function updateManifest() {
    const manifestPath = path.join(root, 'PowerShellUniversal.Mui.psd1');
    if (!fs.existsSync(manifestPath)) return;
    const { functions, aliases: aliasNames } = collectExports();
    const format = (items) => `@(\n${items.map((item) => `        ${psString(item)}`).join(',\n')}\n    )`;
    let manifest = fs.readFileSync(manifestPath, 'utf8');
    manifest = manifest.replace(/FunctionsToExport\s*=\s*@\([^)]*\)/, `FunctionsToExport = ${format(functions)}`);
    manifest = manifest.replace(/AliasesToExport\s*=\s*@\([^)]*\)/, `AliasesToExport = ${format(aliasNames)}`);
    fs.writeFileSync(manifestPath, manifest);
    console.log(`Manifest exports ${functions.length} functions and ${aliasNames.length} aliases.`);
}

async function loadCatalog() {
    const catalogPath = path.join(root, 'tools', 'catalog.mjs');
    if (!fs.existsSync(catalogPath)) return { categories: [], catalog: {} };
    return import(pathToFileURL(catalogPath).href);
}

async function main() {
    const { categories, catalog } = await loadCatalog();
    const extracted = extractProps([...components], propTypes);
    const svgIcon = extractProps(['SvgIcon'])['SvgIcon'];
    const specs = [];

    for (const component of components) {
        const info = extracted[component];
        const noun = nouns[component] ?? component;
        specs.push({
            cmdlet: `New-MUI${noun}`,
            noun,
            component,
            clientComponent: component,
            parameters: buildParameters(component, info),
            hasContent: info.hasChildren && !noContent.has(component),
            catalogEntry: catalog[noun],
            link: `https://mui.com/material-ui/api/${toKebab(component)}/`,
        });
    }

    // New-MUIIcon renders any icon of @mui/icons-material by name.
    specs.push({
        cmdlet: 'New-MUIIcon',
        noun: 'Icon',
        component: 'SvgIcon',
        clientComponent: 'PsuIcon',
        parameters: buildParameters('SvgIcon', {
            props: [
                {
                    name: 'icon', kind: 'string', mandatory: true,
                    description: 'The name of the icon in @mui/icons-material without its variant suffix, for example Delete, Home or Settings. Use Find-MUIIcon to search the names.',
                    completer: '[ArgumentCompleter({ param($Command, $Parameter, $Word) Find-MUIIcon -Name "$Word*" })]',
                },
                {
                    name: 'variant', kind: 'enum', values: iconVariants, default: 'Filled', strict: true,
                    description: 'The icon style.',
                },
                ...svgIcon.props,
            ],
        }),
        positional: ['icon'],
        hasContent: false,
        catalogEntry: catalog.Icon,
        link: 'https://mui.com/material-ui/material-icons/',
    });

    fs.rmSync(componentsDirectory, { recursive: true, force: true });
    fs.mkdirSync(componentsDirectory, { recursive: true });
    fs.mkdirSync(dataDirectory, { recursive: true });
    fs.mkdirSync(privateDirectory, { recursive: true });

    for (const spec of specs) {
        fs.writeFileSync(path.join(componentsDirectory, `${spec.cmdlet}.ps1`), renderFunction(spec));
    }

    fs.writeFileSync(path.join(privateDirectory, 'Metadata.ps1'), renderMetadata(specs));
    fs.writeFileSync(path.join(dataDirectory, 'icons.txt'), `${readIconNames().join('\n')}\n`);

    const docs = {
        categories,
        components: specs.map((spec) => ({
            name: spec.noun,
            cmdlet: spec.cmdlet,
            component: spec.component,
            category: spec.catalogEntry?.category ?? 'Utils',
            synopsis: spec.catalogEntry?.synopsis ?? `Creates a Material UI ${spec.component} component.`,
            description: spec.catalogEntry?.description ?? '',
            link: spec.link,
            hasContent: spec.hasContent,
            parameters: spec.parameters.map((parameter) => ({
                name: parameter.parameter,
                type: parameterType(parameter).slice(1, -1),
                description: parameterHelp(parameter).replace(/\n/g, ' '),
                default: parameter.default,
                values: parameter.values ?? parameter.suggestions,
            })),
            examples: spec.catalogEntry?.examples ?? [],
        })).sort((a, b) => a.name.localeCompare(b.name)),
    };
    fs.writeFileSync(path.join(dataDirectory, 'catalog.json'), `${JSON.stringify(docs, null, 2)}\n`);

    const missing = specs.filter((spec) => !spec.catalogEntry).map((spec) => spec.noun);
    console.log(`Generated ${specs.length} component cmdlets.`);
    if (missing.length > 0) console.log(`No catalog entry for: ${missing.join(', ')}`);
    updateManifest();
}

await main();
