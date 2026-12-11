import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { apiPath, dashboardId, timezone, storageKey } from './config.js';
import { createStore } from './store.js';
import { dispatch } from './registry.js';
import { downloadUrl } from './api.js';
import { navigate } from './router.js';

// idle, connecting, connected, reconnecting or failed.
export const hubStatus = createStore('idle');

const handlers = new Map();
const wired = new Set();
let connection = null;
let resource = '';

// SignalR calls every handler registered under a name and rejects several results, so each name is wired once.
function wire(name) {
    if (!connection || wired.has(name)) {
        return;
    }

    wired.add(name);
    connection.on(name, (...args) => {
        const entry = handlers.get(name);
        if (!entry) {
            return undefined;
        }

        const result = entry.handler(...args);
        if (entry.reply) {
            return result;
        }

        // SignalR logs an error when a handler returns a value the server did not ask for.
        return result instanceof Promise ? result.then(() => undefined) : undefined;
    });
}

// Registers the handler of a server message. Set reply for messages the server awaits; their handler's value is
// returned to the server. A later registration under the same name replaces the earlier one.
export function onMessage(name, handler, { reply = false } = {}) {
    const key = name.toLowerCase();
    handlers.set(key, { handler, reply });
    wire(key);
}

// Objects arrive as JSON strings; strings arrive as they are.
export function parsePayload(payload) {
    if (typeof payload !== 'string') {
        return payload ?? null;
    }

    if (payload === '') {
        return null;
    }

    try {
        return JSON.parse(payload);
    } catch {
        return payload;
    }
}

export function writeLog(level, message) {
    connection?.invoke('writeLog', { level, message: String(message), resource }).catch(() => {});
}

export function logError(message) {
    writeLog(0, message);
}

// Answers a read-host prompt of the server.
export function sendState(requestId, value) {
    return connection?.invoke('getState', requestId, value).catch((error) => console.error(error));
}

const focusable = 'input:not([type="hidden"]), textarea, select, button, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

function selectElement(data) {
    if (dispatch(data.componentId, 'select', data) !== undefined) {
        return;
    }

    const element = document.getElementById(data.componentId);
    if (!element) {
        return;
    }

    const target = element.matches(focusable) ? element : element.querySelector(focusable) ?? element;
    target.focus({ preventScroll: true });
    if (data.scrollToComponent) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function runScript(script) {
    // Indirect eval runs the script in the global scope.
    return (0, eval)(script);
}

onMessage('setState', (payload) => {
    const data = parsePayload(payload);
    dispatch(data.componentId, 'setState', data);
});

onMessage('addElement', (payload) => {
    const data = parsePayload(payload);
    dispatch(data.componentId, 'addElement', data.elements ?? []);
});

onMessage('removeElement', (payload) => {
    const data = parsePayload(payload);
    dispatch(data.componentId, 'removeElement', data);
});

onMessage('clearElement', (id) => dispatch(id, 'clearElement'));
onMessage('syncElement', (id) => dispatch(id, 'syncElement'));

onMessage('select', (payload) => selectElement(parsePayload(payload)));

onMessage('testForm', (payload) => {
    const data = parsePayload(payload);
    dispatch(data.id, 'testForm', data);
});

onMessage('submitForm', (payload) => {
    const data = parsePayload(payload);
    dispatch(data.id, 'submitForm', data);
});

onMessage('requestState', (payload) => {
    const data = parsePayload(payload);
    return JSON.stringify(dispatch(data.componentId, 'requestState', data) ?? null);
}, { reply: true });

onMessage('log', (message) => console.log(message));
onMessage('write', (message) => console.log(message));

onMessage('invokejavascript', (script) => {
    try {
        runScript(script);
    } catch (error) {
        console.error(error);
    }
});

// A thrown error is returned to the server, so Invoke-MUIJavaScript fails with its message.
onMessage('invokejavascriptreturn', async (script) => {
    const result = await runScript(script);
    return result === undefined ? '' : JSON.stringify(result);
}, { reply: true });

onMessage('getLocalStorage', (payload) => {
    const data = parsePayload(payload);
    return window.localStorage.getItem(storageKey(data.name));
}, { reply: true });

onMessage('setLocalStorage', (payload) => {
    const data = parsePayload(payload);
    window.localStorage.setItem(storageKey(data.name), data.value ?? '');
    return '';
}, { reply: true });

onMessage('download', (payload) => {
    const data = parsePayload(payload);
    const anchor = document.createElement('a');
    anchor.href = downloadUrl(data.id);
    anchor.setAttribute('download', data.fileName ?? '');
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
});

onMessage('redirect', (payload) => {
    const data = parsePayload(payload);
    if (data.openInNewWindow) {
        window.open(data.url, '_blank', 'noopener');
    } else if (data.url.startsWith('/') && !data.native) {
        navigate(data.url);
    } else {
        window.location.href = data.url;
    }
});

onMessage('ping', () => 'pong', { reply: true });
onMessage('refresh', () => setTimeout(() => window.location.reload(), 500));

// The server broadcasts these to the clients of every app; the app does not need them.
onMessage('reload', () => {});
onMessage('start', () => {});
onMessage('stop', () => {});
onMessage('setConnectionId', () => {});

// Connects to the app hub. Resolves once connected; on failure the page reloads once, then hubStatus is failed.
export function startHub({ sessionId, pageId, appName }) {
    resource = appName ?? '';
    const reloadKey = `dashboard:${apiPath}:${dashboardId}:connection-reload`;
    const query = new URLSearchParams({ dashboardid: dashboardId, pageid: pageId, sessionid: sessionId, timezone });
    let failureReported = false;
    let recoveryTimer;

    connection = new HubConnectionBuilder()
        .withUrl(`${apiPath}/dashboardhub?${query}`)
        .withAutomaticReconnect([2000, 10000, 30000, 60000])
        .configureLogging(LogLevel.Warning)
        .build();

    wired.clear();
    for (const name of handlers.keys()) {
        wire(name);
    }

    const recover = (error) => {
        clearTimeout(recoveryTimer);
        if (failureReported) {
            return;
        }

        failureReported = true;
        console.error('The app connection failed.', error);

        // The guard survives the reload, so a connection that keeps failing shows an error instead of reloading forever.
        try {
            if (!window.sessionStorage.getItem(reloadKey)) {
                window.sessionStorage.setItem(reloadKey, 'true');
                window.location.reload();
                return;
            }
        } catch (storageError) {
            console.error('Unable to save the connection recovery state.', storageError);
        }

        hubStatus.set('failed');
    };

    const resetGuard = () => {
        clearTimeout(recoveryTimer);
        // The server can still drop a connection soon after the handshake.
        recoveryTimer = setTimeout(() => {
            try {
                window.sessionStorage.removeItem(reloadKey);
            } catch {
                // Storage can be unavailable; the guard then only lasts until the tab closes.
            }
        }, 60000);
    };

    connection.onclose(recover);
    connection.onreconnecting(() => {
        clearTimeout(recoveryTimer);
        hubStatus.set('reconnecting');
    });
    connection.onreconnected(() => {
        resetGuard();
        hubStatus.set('connected');
    });

    hubStatus.set('connecting');
    return connection.start().then(
        () => {
            resetGuard();
            hubStatus.set('connected');
            writeLog(2, 'WebSocket connected');
        },
        (error) => {
            recover(error);
            throw error;
        },
    );
}
