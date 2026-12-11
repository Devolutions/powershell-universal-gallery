import * as React from 'react';
import {
    Alert,
    AlertTitle,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Fade,
    Grow,
    IconButton,
    LinearProgress,
    ListItemText,
    MenuItem,
    Paper,
    Slide,
    SnackbarContent,
    TextField,
    Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { createStore, useStore } from './store.js';
import { onMessage, parsePayload, sendState } from './hub.js';
import { postEvent, setErrorReporter } from './api.js';
import { renderContent } from './render.jsx';

const snackbars = createStore([]);
const dialogs = createStore([]);
const prompts = createStore([]);
const progress = createStore(null);

let localId = 0;

// Shows a snackbar from the client, for example for an error of an event handler.
export function showSnackbar(options) {
    const item = {
        id: `client-${++localId}`,
        variant: 'filled',
        autoHideDuration: 5000,
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
        closeButton: true,
        transition: 'Grow',
        ...options,
        open: true,
        version: ++localId,
    };

    snackbars.set((items) => [...items.filter((existing) => existing.id !== item.id), item]);
}

export function hideSnackbar(id) {
    snackbars.set((items) => items.map((item) => (!id || item.id === id ? { ...item, open: false } : item)));
}

function removeSnackbar(id, version) {
    snackbars.set((items) => items.filter((item) => item.id !== id || item.version !== version));
}

export function showDialog(data) {
    const item = { ...data, open: true, version: ++localId };
    dialogs.set((items) => {
        const index = items.findIndex((existing) => existing.id === item.id && existing.open);
        if (index < 0) {
            return [...items, item];
        }

        const next = [...items];
        next[index] = item;
        return next;
    });
}

export function hideDialog({ id, all } = {}) {
    dialogs.set((items) => {
        if (all) {
            return items.map((item) => ({ ...item, open: false }));
        }

        let target = id;
        if (!target) {
            const open = items.filter((item) => item.open);
            target = open[open.length - 1]?.id;
        }

        return items.map((item) => (item.id === target ? { ...item, open: false } : item));
    });
}

function removeDialog(version) {
    dialogs.set((items) => items.filter((item) => item.version !== version));
}

function copyWithSelection(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.setAttribute('readonly', '');
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.select();
    try {
        return document.execCommand('copy');
    } finally {
        document.body.removeChild(textArea);
    }
}

// The asynchronous clipboard API only exists in secure contexts.
export async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
    }

    return copyWithSelection(text);
}

setErrorReporter((message) => {
    console.error(message);
    showSnackbar({ message: String(message), severity: 'error', autoHideDuration: 8000 });
});

// The server reports event handler errors as "<b>title</b><br/>error" without encoding either part, so the text is
// split rather than parsed as HTML; markup in the error stays visible text.
onMessage('showToast', (payload) => {
    const data = parsePayload(payload);
    const text = typeof data === 'string' ? data : String(data?.message ?? '');
    const match = /^<b>([\s\S]*?)<\/b><br\/>([\s\S]*)$/.exec(text);
    const title = match?.[1];
    const body = match?.[2]?.trim();
    // A thrown error arrives as the title with an empty body.
    showSnackbar({
        title: body ? title : undefined,
        message: body || (match ? title : text),
        severity: 'error',
        autoHideDuration: 8000,
    });
});

onMessage('showSnackbar', (payload) => showSnackbar(parsePayload(payload)));
onMessage('hideSnackbar', (payload) => hideSnackbar(parsePayload(payload)?.id));
onMessage('showDialog', (payload) => showDialog(parsePayload(payload)));
onMessage('hideDialog', (payload) => hideDialog(parsePayload(payload) ?? {}));
onMessage('readHost', (payload) => {
    const data = parsePayload(payload);
    prompts.set((items) => [...items, data]);
});

onMessage('progress', (payload) => {
    const data = parsePayload(payload);
    progress.set(data?.completed ? null : data);
});

onMessage('clipboard', async (payload) => {
    const data = parsePayload(payload);
    try {
        const copied = data.data != null && (await copyToClipboard(String(data.data)));
        if (!copied) {
            throw new Error('Nothing was copied.');
        }

        if (data.toastOnSuccess) {
            showSnackbar({ message: 'Copied to clipboard', severity: 'success' });
        }
    } catch (error) {
        console.error(error);
        if (data.toastOnError) {
            showSnackbar({ message: 'Unable to copy to clipboard', severity: 'error' });
        }
    }
});

const transitions = { Grow, Fade, Slide };

function SnackbarItem({ item }) {
    const [hovered, setHovered] = React.useState(false);
    const Transition = transitions[item.transition] ?? Grow;
    const { id, version, open, autoHideDuration } = item;

    React.useEffect(() => {
        if (!open || hovered || autoHideDuration == null) {
            return undefined;
        }

        const timer = setTimeout(() => hideSnackbar(id), autoHideDuration);
        return () => clearTimeout(timer);
    }, [id, version, open, hovered, autoHideDuration]);

    const close = item.closeButton ? (
        <IconButton size="small" aria-label="Close" color="inherit" onClick={() => hideSnackbar(id)}>
            <CloseIcon fontSize="small" />
        </IconButton>
    ) : null;

    const action =
        item.action || close ? (
            <>
                {item.action ? renderContent(item.action) : null}
                {close}
            </>
        ) : undefined;

    const transitionProps = item.transition === 'Slide' ? { direction: item.anchorOrigin?.vertical === 'top' ? 'down' : 'up' } : {};

    const body = item.severity ? (
        <Alert severity={item.severity} variant={item.variant} action={action} sx={{ width: '100%', boxShadow: 6 }}>
            {item.title ? <AlertTitle>{item.title}</AlertTitle> : null}
            {item.message}
        </Alert>
    ) : (
        <SnackbarContent
            message={
                item.title ? (
                    <>
                        <Typography variant="subtitle2" component="div">
                            {item.title}
                        </Typography>
                        {item.message}
                    </>
                ) : (
                    item.message
                )
            }
            action={action}
        />
    );

    return (
        <Transition in={open} appear onExited={() => removeSnackbar(id, version)} {...transitionProps}>
            <Box
                id={id}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                sx={{ pointerEvents: 'auto', minWidth: { sm: 288 }, maxWidth: { xs: '100%', sm: 560 } }}
            >
                {body}
            </Box>
        </Transition>
    );
}

const anchors = [
    ['top', 'left'],
    ['top', 'center'],
    ['top', 'right'],
    ['bottom', 'left'],
    ['bottom', 'center'],
    ['bottom', 'right'],
];

function SnackbarHost() {
    const items = useStore(snackbars);
    return anchors.map(([vertical, horizontal]) => {
        const group = items.filter(
            (item) => (item.anchorOrigin?.vertical ?? 'bottom') === vertical && (item.anchorOrigin?.horizontal ?? 'left') === horizontal,
        );

        if (group.length === 0) {
            return null;
        }

        return (
            <Box
                key={`${vertical}-${horizontal}`}
                sx={{
                    position: 'fixed',
                    zIndex: 'snackbar',
                    display: 'flex',
                    gap: 1,
                    pointerEvents: 'none',
                    flexDirection: vertical === 'top' ? 'column' : 'column-reverse',
                    alignItems: horizontal === 'left' ? 'flex-start' : horizontal === 'right' ? 'flex-end' : 'center',
                    [vertical]: { xs: 8, sm: 24 },
                    ...(horizontal === 'center'
                        ? { left: '50%', transform: 'translateX(-50%)' }
                        : { [horizontal]: { xs: 8, sm: 24 } }),
                    maxWidth: 'calc(100vw - 16px)',
                }}
            >
                {group.map((item) => (
                    <SnackbarItem key={`${item.id}-${item.version}`} item={item} />
                ))}
            </Box>
        );
    });
}

function FeedbackDialog({ item }) {
    const { id, version, open, persistent } = item;
    const titleId = `${id}-title`;

    const close = (reason) => {
        if (persistent && (reason === 'backdropClick' || reason === 'escapeKeyDown')) {
            return;
        }

        hideDialog({ id });
    };

    const closed = () => {
        if (item.onClose?.$event) {
            postEvent(item.onClose.$event, null);
        }

        removeDialog(version);
    };

    const hasTitle = item.title != null && item.title !== '';
    return (
        <Dialog
            id={id}
            open={open}
            onClose={(_, reason) => close(reason)}
            fullWidth={item.fullWidth}
            fullScreen={item.fullScreen}
            maxWidth={item.maxWidth ?? 'sm'}
            scroll={item.scroll ?? 'paper'}
            sx={item.sx}
            aria-labelledby={hasTitle ? titleId : undefined}
            slotProps={{ transition: { onExited: closed } }}
        >
            {hasTitle || item.closeButton ? (
                <DialogTitle id={titleId} sx={item.closeButton ? { pr: 7 } : undefined}>
                    {hasTitle ? (typeof item.title === 'string' ? item.title : renderContent(item.title)) : null}
                </DialogTitle>
            ) : null}
            {item.closeButton ? (
                <IconButton aria-label="Close" onClick={() => hideDialog({ id })} sx={{ position: 'absolute', right: 8, top: 8 }}>
                    <CloseIcon />
                </IconButton>
            ) : null}
            <DialogContent dividers={item.dividers}>{renderContent(item.content)}</DialogContent>
            {item.actions ? <DialogActions>{renderContent(item.actions)}</DialogActions> : null}
        </Dialog>
    );
}

function DialogHost() {
    const items = useStore(dialogs);
    return items.map((item) => <FeedbackDialog key={item.version} item={item} />);
}

// Longer choice lists fall back to a dropdown so the dialog actions do not overflow.
const MaxChoiceButtons = 4;

function stripAccelerator(label) {
    return String(label ?? '').replace(/&(.)/g, '$1');
}

function HostPrompt({ prompt }) {
    const [open, setOpen] = React.useState(true);
    const [value, setValue] = React.useState(() => {
        if (prompt.type === 'PromptForChoice') {
            return prompt.defaultChoice >= 0 ? prompt.defaultChoice : '';
        }

        return prompt.type === 'Credential' ? prompt.userName ?? '' : '';
    });
    const [password, setPassword] = React.useState('');
    const answered = React.useRef(false);

    const choices = prompt.choices ?? [];
    const choiceButtons = prompt.type === 'PromptForChoice' && choices.length > 0 && choices.length <= MaxChoiceButtons;

    const answer = (submit, choice = value) => {
        if (answered.current) {
            return;
        }

        answered.current = true;
        if (prompt.type === 'Credential') {
            sendState(prompt.id, submit ? JSON.stringify({ UserName: value, Password: password }) : '{}');
        } else if (prompt.type === 'PromptForChoice') {
            sendState(prompt.id, submit && choice !== '' ? String(choice) : null);
        } else {
            sendState(prompt.id, submit ? value : null);
        }

        setOpen(false);
    };

    const onKeyDown = (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            answer(true);
        }
    };

    let fields;
    if (choiceButtons) {
        fields = null;
    } else if (prompt.type === 'PromptForChoice') {
        fields = (
            <TextField select fullWidth variant="standard" margin="dense" label="Choice" value={value} onChange={(event) => setValue(event.target.value)}>
                {choices.map((choice, index) => (
                    <MenuItem key={index} value={index}>
                        <ListItemText primary={stripAccelerator(choice.label)} secondary={choice.helpMessage || null} />
                    </MenuItem>
                ))}
            </TextField>
        );
    } else if (prompt.type === 'Credential') {
        fields = (
            <>
                <TextField autoFocus fullWidth variant="standard" margin="dense" label="User name" autoComplete="username" value={value} onChange={(event) => setValue(event.target.value)} onKeyDown={onKeyDown} />
                <TextField fullWidth variant="standard" margin="dense" label="Password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} onKeyDown={onKeyDown} />
            </>
        );
    } else {
        fields = (
            <TextField
                autoFocus
                fullWidth
                variant="standard"
                margin="dense"
                type={prompt.secureString ? 'password' : 'text'}
                autoComplete="off"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={onKeyDown}
            />
        );
    }

    return (
        <Dialog
            open={open}
            fullWidth
            maxWidth="xs"
            onClose={() => answer(false)}
            slotProps={{ transition: { onExited: () => prompts.set((items) => items.filter((item) => item !== prompt)) } }}
        >
            {prompt.title ? <DialogTitle>{prompt.title}</DialogTitle> : null}
            <DialogContent>
                {prompt.description ? <DialogContentText sx={{ whiteSpace: 'pre-wrap' }}>{prompt.description}</DialogContentText> : null}
                {fields}
            </DialogContent>
            <DialogActions>
                {choiceButtons ? (
                    choices.map((choice, index) => (
                        <Button
                            key={index}
                            autoFocus={index === prompt.defaultChoice}
                            variant={index === prompt.defaultChoice ? 'contained' : 'text'}
                            title={choice.helpMessage || undefined}
                            onClick={() => answer(true, index)}
                        >
                            {stripAccelerator(choice.label)}
                        </Button>
                    ))
                ) : (
                    <>
                        <Button onClick={() => answer(false)}>Cancel</Button>
                        <Button variant="contained" onClick={() => answer(true)}>
                            OK
                        </Button>
                    </>
                )}
            </DialogActions>
        </Dialog>
    );
}

function PromptHost() {
    const items = useStore(prompts);
    return items.length > 0 ? <HostPrompt key={items[0].id} prompt={items[0]} /> : null;
}

function formatRemaining(seconds) {
    if (seconds == null || seconds < 0) {
        return null;
    }

    const minutes = Math.floor(seconds / 60);
    return minutes > 0 ? `${minutes} min ${seconds % 60} s remaining` : `${seconds} s remaining`;
}

function ProgressHost() {
    const data = useStore(progress);
    if (!data) {
        return null;
    }

    const percent = data.percentComplete;
    const determinate = typeof percent === 'number' && percent >= 0;
    const remaining = formatRemaining(data.secondsRemaining);

    return (
        <Paper
            elevation={6}
            role="status"
            aria-live="polite"
            sx={{ position: 'fixed', zIndex: 'snackbar', top: 72, left: '50%', transform: 'translateX(-50%)', width: 'min(480px, calc(100vw - 16px))', p: 2 }}
        >
            {data.activity ? <Typography variant="subtitle1">{data.activity}</Typography> : null}
            {data.statusDescription ? (
                <Typography variant="body2" color="text.secondary">
                    {data.statusDescription}
                </Typography>
            ) : null}
            <LinearProgress
                sx={{ my: 1 }}
                variant={determinate ? 'determinate' : 'indeterminate'}
                value={determinate ? Math.min(percent, 100) : undefined}
            />
            {data.currentOperation || data.operation || remaining ? (
                <Typography variant="caption" color="text.secondary">
                    {[data.currentOperation ?? data.operation, remaining].filter(Boolean).join(' - ')}
                </Typography>
            ) : null}
        </Paper>
    );
}

// Renders the snackbars, dialogs, host prompts and progress sent by the server.
export function FeedbackHost() {
    return (
        <>
            <SnackbarHost />
            <DialogHost />
            <PromptHost />
            <ProgressHost />
        </>
    );
}
