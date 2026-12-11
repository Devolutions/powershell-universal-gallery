import * as React from 'react';
import * as Mui from '@mui/material';
import { postEvent } from './api.js';
import { register } from './registry.js';

const h = React.createElement;

// Custom components (Psu*) are registered by main.jsx so that this module does not depend on them.
const customComponents = new Map();

export function defineComponents(map) {
    for (const [name, component] of Object.entries(map)) {
        customComponents.set(name, component);
    }
}

export function getComponent(name) {
    return customComponents.get(name) ?? Mui[name];
}

// The server serializer camelCases keys, so keys that must keep their case arrive with a leading ^.
export function stripKey(key) {
    return key.startsWith('^') ? key.slice(1) : key;
}

export function isDescriptor(value) {
    return value !== null && typeof value === 'object' && value.type === 'mui' && typeof value.component === 'string';
}

function getMarker(value) {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
        return null;
    }

    const keys = Object.keys(value);
    if (keys.length !== 1) {
        return null;
    }

    switch (keys[0]) {
        case '$fn':
        case '$event':
        case '$element':
        case '$null':
        case '$json':
            return keys[0];
        default:
            return null;
    }
}

export function isEventMarker(value) {
    return getMarker(value) === '$event';
}

export function isNullMarker(value) {
    return getMarker(value) === '$null';
}

const functionCache = new Map();

// Compiles the JavaScript source of New-MUIFunction. Functions are cached so that they keep their identity.
export function compileFunction(source) {
    if (functionCache.has(source)) {
        return functionCache.get(source);
    }

    let compiled;
    try {
        compiled = new Function('React', 'Mui', 'h', `return (${source});`)(React, Mui, h);
    } catch (error) {
        console.error(`Failed to compile the function: ${source}`, error);
        compiled = () => null;
    }

    functionCache.set(source, compiled);
    return compiled;
}

// Converts event arguments into data that can be sent to the server as $EventData.
export function toSerializable(value) {
    if (value === undefined) {
        return null;
    }

    const seen = new WeakSet();
    try {
        const text = JSON.stringify(value, (key, item) => {
            if (typeof item === 'function' || typeof item === 'symbol') {
                return undefined;
            }

            if (item !== null && typeof item === 'object') {
                if (React.isValidElement(item) || (typeof Node !== 'undefined' && item instanceof Node) || item === window) {
                    return undefined;
                }

                if (seen.has(item)) {
                    return undefined;
                }

                seen.add(item);
            }

            return item;
        });

        return text === undefined ? null : JSON.parse(text);
    } catch {
        return null;
    }
}

function isEvent(value) {
    return value !== null && typeof value === 'object' && ('nativeEvent' in value || (typeof Event !== 'undefined' && value instanceof Event));
}

export function extractEventData(args) {
    const [first, second] = args;
    if (!isEvent(first)) {
        return toSerializable(first);
    }

    if (typeof first.type === 'string' && first.type.startsWith('key')) {
        const { key, code, altKey, ctrlKey, shiftKey, metaKey } = first;
        return { key, code, altKey, ctrlKey, shiftKey, metaKey };
    }

    if (args.length > 1 && second !== undefined && !React.isValidElement(second)) {
        return toSerializable(second);
    }

    const target = first.target;
    if (target instanceof HTMLInputElement) {
        return target.type === 'checkbox' || target.type === 'radio' ? target.checked : target.value;
    }

    if (target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement) {
        return target.value;
    }

    return null;
}

export function createEventHandler(name) {
    return (...args) => {
        postEvent(name, extractEventData(args));
    };
}

// Resolves the values of a $json marker: keys are kept as they are and only functions are compiled.
export function resolveRaw(value) {
    if (Array.isArray(value)) {
        return value.map(resolveRaw);
    }

    if (value !== null && typeof value === 'object') {
        if (getMarker(value) === '$fn') {
            return compileFunction(value.$fn);
        }

        const result = {};
        for (const [key, item] of Object.entries(value)) {
            result[key] = resolveRaw(item);
        }
        return result;
    }

    return value;
}

// Converts a serialized prop value into the value given to React.
export function resolveValue(value) {
    if (value === null || value === undefined || typeof value !== 'object') {
        return value;
    }

    if (Array.isArray(value)) {
        return value.map(resolveValue);
    }

    if (isDescriptor(value)) {
        return renderDescriptor(value);
    }

    switch (getMarker(value)) {
        case '$fn':
            return compileFunction(value.$fn);
        case '$event':
            return createEventHandler(value.$event);
        case '$element': {
            const id = value.$element;
            return () => document.getElementById(id);
        }
        case '$null':
            return null;
        case '$json':
            try {
                return resolveRaw(JSON.parse(value.$json));
            } catch {
                return null;
            }
        default:
            break;
    }

    const result = {};
    for (const [key, item] of Object.entries(value)) {
        result[stripKey(key)] = resolveValue(item);
    }
    return result;
}

function renderItem(item) {
    if (item === null || item === undefined || typeof item === 'boolean') {
        return null;
    }

    if (typeof item === 'string' || typeof item === 'number') {
        return item;
    }

    if (Array.isArray(item)) {
        return item.map(renderItem);
    }

    if (isDescriptor(item)) {
        return renderDescriptor(item);
    }

    if (getMarker(item) === '$fn') {
        const compiled = compileFunction(item.$fn);
        return typeof compiled === 'function' ? compiled() : compiled;
    }

    return JSON.stringify(item);
}

const contentCache = new WeakMap();

// Renders the content of a component. A single function is passed through as a render-prop child.
export function renderContent(content) {
    if (content === null || content === undefined) {
        return undefined;
    }

    if (!Array.isArray(content)) {
        return renderItem(content);
    }

    if (contentCache.has(content)) {
        return contentCache.get(content);
    }

    let result;
    if (content.length === 1 && getMarker(content[0]) === '$fn') {
        result = compileFunction(content[0].$fn);
    } else {
        const items = content.map(renderItem).filter((item) => item !== null && item !== undefined);
        result = items.length === 0 ? undefined : items.length === 1 ? items[0] : items;
    }

    contentCache.set(content, result);
    return result;
}

// Components whose children the client renders itself, or that do not accept children.
const noContent = new Set([
    'Autocomplete', 'Checkbox', 'CircularProgress', 'FilledInput', 'FormControlLabel', 'Input', 'InputBase', 'LinearProgress',
    'MobileStepper', 'OutlinedInput', 'Pagination', 'Radio', 'SnackbarContent', 'SpeedDialAction', 'SpeedDialIcon',
    'StepConnector', 'StepIcon', 'Switch', 'TablePagination', 'TextareaAutosize', 'GlobalStyles',
]);

// Components that pass an id to a child or do not render an element of their own.
const noId = new Set(['Fade', 'Grow', 'Zoom', 'Slide', 'ClickAwayListener', 'Portal', 'CssBaseline', 'GlobalStyles', 'Tooltip']);

// Props that parent components read from their children, for example Select reads the value and text of each MenuItem.
// Tooltip names its child with aria-label unless the child already has one, so the ARIA names are exposed too.
const exposedKeys = ['value', 'disabled', 'showLabel', 'required', 'className', 'variant', 'color', 'fontSize', 'FabProps', 'selected', 'aria-label', 'aria-labelledby', 'aria-describedby'];

const exposedCache = new WeakMap();

function getExposed(descriptor) {
    let exposed = exposedCache.get(descriptor);
    if (!exposed) {
        exposed = {};
        const props = descriptor.props ?? {};
        for (const [key, value] of Object.entries(props)) {
            const name = stripKey(key);
            if (exposedKeys.includes(name) && !isEventMarker(value)) {
                exposed[name] = resolveValue(value);
            }
        }

        if (descriptor.content !== undefined && !noContent.has(descriptor.component)) {
            const children = renderContent(descriptor.content);
            if (children !== undefined) {
                exposed.children = children;
            }
        }

        exposedCache.set(descriptor, exposed);
    }

    return exposed;
}

const elementCache = new WeakMap();

export function renderDescriptor(descriptor) {
    let element = elementCache.get(descriptor);
    if (!element) {
        const exposed = getExposed(descriptor);
        element = h(getNodeType(descriptor.component), { key: descriptor.id, node: descriptor, exposed, ...exposed });
        elementCache.set(descriptor, element);
    }

    return element;
}

// Fields register with the form that contains them so that it can read and reset their values.
export const FormContext = React.createContext(null);

const target = (event) => event?.target?.value;
const second = (event, value) => value;
const toFalse = () => false;
const toTrue = () => true;

function firstChildValue(node, fallback) {
    const first = (node.content ?? []).find(isDescriptor);
    const value = first?.props?.value;
    return value === undefined ? fallback : value;
}

function firstOptionValue(node) {
    const option = (node.content ?? []).find((item) => isDescriptor(item) && item.props?.tag === 'option');
    if (!option) {
        return '';
    }

    const value = option.props?.attributes?.value;
    if (value !== undefined && value !== null) {
        return String(value);
    }

    const text = (option.content ?? []).find((item) => typeof item === 'string' || typeof item === 'number');
    return text === undefined ? '' : String(text);
}

const textValue = [{ prop: 'value', initial: () => '', events: { onChange: target } }];
const checkedValue = [{ prop: 'checked', initial: () => false, events: { onChange: second } }];
const openValue = [{ prop: 'open', events: { onClose: toFalse } }];

// The props that the client keeps in state so that the UI responds without a round trip and Get-MUIComponent can read them.
const controls = {
    TextField: textValue,
    Input: textValue,
    InputBase: textValue,
    OutlinedInput: textValue,
    FilledInput: textValue,
    TextareaAutosize: textValue,
    NativeSelect: [{ prop: 'value', initial: (props, node) => firstOptionValue(node), events: { onChange: target } }],
    Select: [{ prop: 'value', initial: (props) => (props.multiple ? [] : ''), events: { onChange: target } }],
    Checkbox: checkedValue,
    Switch: checkedValue,
    Radio: [{ prop: 'checked', events: { onChange: second } }],
    RadioGroup: [{ prop: 'value', initial: () => null, events: { onChange: second } }],
    Slider: [{ prop: 'value', initial: (props) => props.min ?? 0, events: { onChange: second }, debounce: 200 }],
    Rating: [{ prop: 'value', initial: () => null, events: { onChange: second } }],
    ToggleButtonGroup: [{ prop: 'value', initial: (props) => (props.exclusive ? null : []), events: { onChange: second } }],
    Tabs: [{ prop: 'value', initial: (props, node) => firstChildValue(node, 0), events: { onChange: second } }],
    BottomNavigation: [{ prop: 'value', initial: () => null, events: { onChange: second } }],
    Accordion: [{ prop: 'expanded', initial: () => false, events: { onChange: second } }],
    Autocomplete: [
        { prop: 'value', initial: (props) => (props.multiple ? [] : null), events: { onChange: second } },
        { prop: 'inputValue', initial: () => '', events: { onInputChange: second } },
    ],
    Pagination: [{ prop: 'page', initial: () => 1, events: { onChange: second } }],
    TablePagination: [
        { prop: 'page', initial: () => 0, events: { onPageChange: second } },
        {
            prop: 'rowsPerPage',
            initial: (props) => {
                const option = props.rowsPerPageOptions?.[0];
                return (option !== null && typeof option === 'object' ? option.value : option) ?? 10;
            },
            events: { onRowsPerPageChange: (event) => Number.parseInt(event.target.value, 10) },
            reset: { page: 0 },
        },
    ],
    Dialog: openValue,
    Drawer: openValue,
    Menu: openValue,
    Popover: openValue,
    Modal: openValue,
    Snackbar: [{ prop: 'open', events: { onClose: (event, reason) => (reason === 'clickaway' ? undefined : false) } }],
    SwipeableDrawer: [{ prop: 'open', events: { onClose: toFalse, onOpen: toTrue } }],
    PsuDatePicker: [{ prop: 'value', initial: () => '' }],
    PsuUpload: [{ prop: 'value' }],
};

// The prop that holds the value of a form field.
const fieldKeys = {
    TextField: 'value', Input: 'value', InputBase: 'value', OutlinedInput: 'value', FilledInput: 'value', TextareaAutosize: 'value',
    NativeSelect: 'value', Select: 'value', Checkbox: 'checked', Switch: 'checked', RadioGroup: 'value', Slider: 'value',
    Rating: 'value', ToggleButtonGroup: 'value', Autocomplete: 'value', PsuDatePicker: 'value', PsuUpload: 'value',
};

// Events whose data is the closing reason rather than the new value of the controlled prop.
const reasonEvents = new Set(['onClose', 'onOpen']);

function capitalize(text) {
    return text[0].toUpperCase() + text.slice(1);
}

function createState(name, node) {
    const props = {};
    for (const [key, value] of Object.entries(node.props ?? {})) {
        if (!isNullMarker(value)) {
            props[stripKey(key)] = value;
        }
    }

    for (const control of controls[name] ?? []) {
        if (props[control.prop] !== undefined) {
            continue;
        }

        const defaultKey = `default${capitalize(control.prop)}`;
        if (props[defaultKey] !== undefined) {
            props[control.prop] = props[defaultKey];
            delete props[defaultKey];
        } else if (control.initial) {
            props[control.prop] = control.initial(props, node);
        }
    }

    return { node, props, initial: { ...props }, content: node.content, hidden: false };
}

function areOptionsEqual(option, value) {
    if (option === value) {
        return true;
    }

    if (option !== null && value !== null && typeof option === 'object' && typeof value === 'object') {
        if ('value' in option && 'value' in value) {
            return option.value === value.value;
        }

        if ('label' in option && 'label' in value) {
            return option.label === value.label;
        }

        return JSON.stringify(option) === JSON.stringify(value);
    }

    return false;
}

const autocompleteFieldKeys = ['label', 'placeholder', 'helperText', 'error', 'required', 'textFieldProps'];

function prepareAutocomplete(props) {
    const field = {};
    for (const key of autocompleteFieldKeys) {
        field[key] = props[key];
        delete props[key];
    }

    if (typeof props.renderInput !== 'function') {
        const { textFieldProps, ...fieldProps } = field;
        props.renderInput = (params) => h(Mui.TextField, { ...params, ...fieldProps, ...(textFieldProps ?? {}) });
    }

    if (!props.isOptionEqualToValue && Array.isArray(props.options) && props.options.some((option) => option !== null && typeof option === 'object')) {
        props.isOptionEqualToValue = areOptionsEqual;
    }
}

function chain(first, next) {
    if (typeof first !== 'function') {
        return next;
    }

    if (typeof next !== 'function') {
        return first;
    }

    return (...args) => {
        first(...args);
        next(...args);
    };
}

function mergeInjected(props, injected) {
    for (const [key, value] of Object.entries(injected)) {
        if (key === 'id') {
            continue;
        }

        if (/^on[A-Z]/.test(key) && typeof value === 'function') {
            props[key] = chain(props[key], value);
        } else if (key === 'style' && value && props.style) {
            props.style = { ...props.style, ...value };
        } else if (key === 'className' && value && props.className) {
            props.className = `${props.className} ${value}`;
        } else {
            props[key] = value;
        }
    }
}

function UnknownComponent({ name }) {
    return h(Mui.Alert, { severity: 'warning' }, `Unknown component: ${name}`);
}

function NodeImpl({ name, node, injected, forwardedRef }) {
    const [state, setState] = React.useState(() => createState(name, node));
    let current = state;
    if (state.node !== node) {
        current = createState(name, node);
        setState(current);
    }

    const stateRef = React.useRef(current);
    stateRef.current = current;

    const form = React.useContext(FormContext);
    const formRef = React.useRef(form);
    formRef.current = form;

    const timers = React.useRef({});
    const id = node.id;
    const fieldKey = fieldKeys[name];

    const setProps = React.useCallback((updates) => {
        setState((previous) => ({ ...previous, props: { ...previous.props, ...updates } }));
    }, []);

    const setValue = React.useCallback((value) => {
        setProps({ [fieldKey ?? 'value']: value });
        formRef.current?.changed();
    }, [fieldKey, setProps]);

    React.useEffect(() => register(id, (type, data) => {
        switch (type) {
            case 'setState':
                setState((previous) => {
                    const props = { ...previous.props };
                    for (const [key, value] of Object.entries(data?.state ?? {})) {
                        const prop = stripKey(key);
                        if (isNullMarker(value)) {
                            delete props[prop];
                        } else {
                            props[prop] = value;
                        }
                    }

                    return { ...previous, props, content: data?.hasContent ? (data.content ?? []) : previous.content };
                });
                return undefined;
            case 'addElement':
                setState((previous) => ({ ...previous, content: [...(previous.content ?? []), ...(Array.isArray(data) ? data : [data])] }));
                return undefined;
            case 'clearElement':
                setState((previous) => ({ ...previous, content: [] }));
                return undefined;
            case 'removeElement':
                setState((previous) => ({ ...previous, hidden: true }));
                return undefined;
            case 'requestState':
                return { ...stateRef.current.props, id, component: name };
            default:
                return undefined;
        }
    }), [id, name]);

    React.useEffect(() => {
        if (!form || !fieldKey) {
            return undefined;
        }

        return form.register(id, {
            get: () => stateRef.current.props[fieldKey],
            reset: () => setProps({ [fieldKey]: stateRef.current.initial[fieldKey] }),
        });
    }, [form, id, fieldKey, setProps]);

    React.useEffect(() => () => {
        for (const timer of Object.values(timers.current)) {
            clearTimeout(timer);
        }
    }, []);

    const rawProps = current.props;
    const props = React.useMemo(() => {
        const result = {};
        for (const [key, value] of Object.entries(rawProps)) {
            result[key] = resolveValue(value);
        }

        for (const control of controls[name] ?? []) {
            for (const [eventName, read] of Object.entries(control.events ?? {})) {
                const raw = rawProps[eventName];
                const userHandler = isEventMarker(raw) ? null : result[eventName];
                result[eventName] = (...args) => {
                    const value = read(...args);
                    // A control without an initial value, such as a Radio inside a RadioGroup, is only kept in state once set.
                    const tracked = control.initial || stateRef.current.props[control.prop] !== undefined;
                    if (value !== undefined && tracked) {
                        setProps({ [control.prop]: value, ...(control.reset ?? {}) });
                        if (fieldKeys[name] === control.prop) {
                            formRef.current?.changed();
                        }
                    }

                    if (typeof userHandler === 'function') {
                        userHandler(...args);
                    }

                    if (isEventMarker(raw)) {
                        const data = reasonEvents.has(eventName) ? extractEventData(args) : toSerializable(value === undefined ? null : value);
                        if (control.debounce) {
                            clearTimeout(timers.current[eventName]);
                            timers.current[eventName] = setTimeout(() => postEvent(raw.$event, data), control.debounce);
                        } else {
                            postEvent(raw.$event, data);
                        }
                    }
                };
            }
        }

        if (name === 'Autocomplete') {
            prepareAutocomplete(result);
        }

        return result;
    }, [rawProps, name, setProps]);

    if (current.hidden) {
        return null;
    }

    const Component = getComponent(name);
    if (!Component) {
        return h(UnknownComponent, { name });
    }

    const finalProps = { ...props };
    mergeInjected(finalProps, injected);

    const isCustom = customComponents.has(name);
    if (isCustom || !noId.has(name)) {
        finalProps.id = id;
    }

    if (forwardedRef) {
        finalProps.ref = forwardedRef;
    }

    if (isCustom) {
        finalProps.node = { id, content: current.content, props: rawProps, setProps, setValue };
        finalProps.children = renderContent(current.content);
    } else if (!noContent.has(name)) {
        const children = renderContent(current.content);
        if (children !== undefined) {
            finalProps.children = children;
        }
    }

    return h(Component, finalProps);
}

class NodeBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { error: null, node: props.node };
    }

    static getDerivedStateFromError(error) {
        return { error };
    }

    static getDerivedStateFromProps(props, state) {
        return props.node !== state.node ? { node: props.node, error: null } : null;
    }

    componentDidCatch(error) {
        console.error(`The ${this.props.name} component failed to render.`, error);
    }

    render() {
        if (this.state.error) {
            return h(
                Mui.Alert,
                { severity: 'error' },
                h(Mui.AlertTitle, null, `${this.props.name} failed to render`),
                String(this.state.error?.message ?? this.state.error),
            );
        }

        return this.props.children;
    }
}

const nodeTypes = new Map();

// Each component gets its own element type that copies muiName, so that MUI parents such as FormControl, StepButton
// and ImageListItem recognize their children.
export function getNodeType(name) {
    let type = nodeTypes.get(name);
    if (type) {
        return type;
    }

    function MuiNode(props) {
        const { node, exposed, ref, ...rest } = props;
        const injected = {};
        for (const key of Object.keys(rest)) {
            if (key !== 'children' && (!(key in exposed) || rest[key] !== exposed[key])) {
                injected[key] = rest[key];
            }
        }

        return h(NodeBoundary, { node, name }, h(NodeImpl, { name, node, injected, forwardedRef: ref }));
    }

    MuiNode.displayName = `${name}Node`;
    type = React.memo(MuiNode);
    type.displayName = name;

    const muiName = Mui[name]?.muiName;
    if (muiName) {
        type.muiName = muiName;
    }

    nodeTypes.set(name, type);
    return type;
}
