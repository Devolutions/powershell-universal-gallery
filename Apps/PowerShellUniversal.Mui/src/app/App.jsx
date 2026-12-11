import * as React from 'react';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import CssBaseline from '@mui/material/CssBaseline';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { appStatus, checkSession, disableRequests, fetchGet, loginUrl, setConnectionId } from '../api.js';
import { isStatic } from '../config.js';
import { FeedbackHost } from '../feedback.jsx';
import { hubStatus, startHub } from '../hub.js';
import { renderContent } from '../render.jsx';
import { useStore } from '../store.js';
import { AppThemeProvider, initTheme } from '../theme.jsx';
import { AppContext } from './context.js';
import ErrorBoundary from './ErrorBoundary.jsx';
import Router from './Page.jsx';
import { normalizePages, toArray } from './pages.js';

const sessionCheckInterval = 5000;
const activityEvents = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll'];

function refresh() {
    window.location.reload();
}

function injectAssets(app) {
    for (const src of toArray(app.scripts)) {
        if (typeof src !== 'string' || src === '' || document.querySelector(`script[src="${CSS.escape(src)}"]`)) {
            continue;
        }

        const script = document.createElement('script');
        script.src = src;
        document.head.appendChild(script);
    }

    for (const href of toArray(app.stylesheets)) {
        if (typeof href !== 'string' || href === '' || document.querySelector(`link[rel="stylesheet"][href="${CSS.escape(href)}"]`)) {
            continue;
        }

        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        document.head.appendChild(link);
    }
}

function CenteredView({ children }) {
    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
            {children}
        </Box>
    );
}

function LoadingView() {
    return (
        <CenteredView>
            <CircularProgress aria-label="Loading the app" />
        </CenteredView>
    );
}

function MessageView({ severity = 'error', title, children, action }) {
    return (
        <CenteredView>
            <Alert severity={severity} sx={{ maxWidth: 720, width: '100%' }} action={action}>
                <AlertTitle>{title}</AlertTitle>
                {children}
            </Alert>
        </CenteredView>
    );
}

const refreshButton = (
    <Button color="inherit" size="small" onClick={refresh}>
        Refresh Page
    </Button>
);

function NotAuthorizedAppView() {
    return (
        <MessageView
            severity="warning"
            title="Not authorized"
            action={
                <Button color="inherit" size="small" href={loginUrl()}>
                    Sign In
                </Button>
            }
        >
            You are not authorized to use this app. Sign in with an account that has access.
        </MessageView>
    );
}

function NotRunningView() {
    return (
        <MessageView severity="info" title="The app is not running." action={refreshButton}>
            Start the app in the admin console, then refresh the page.
        </MessageView>
    );
}

function ScriptErrorView({ error }) {
    return (
        <MessageView title="Error with dashboard script">
            <Typography component="pre" variant="body2" sx={{ m: 0, mt: 1, whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
                {error}
            </Typography>
        </MessageView>
    );
}

function ConnectionErrorView() {
    return (
        <MessageView title="Unable to connect to the app" action={refreshButton}>
            The connection could not be established. Refresh the page to try again.
        </MessageView>
    );
}

function LoadErrorView({ error }) {
    return (
        <MessageView title="Unable to load the app" action={refreshButton}>
            {error}
        </MessageView>
    );
}

// Ends the page once the server no longer knows the session or the user has been idle for too long.
function useExpiry(sessionId, idleTimeout) {
    const [reason, setReason] = React.useState(null);
    const expired = React.useRef(false);

    const expire = React.useCallback((value) => {
        if (expired.current) {
            return;
        }

        expired.current = true;
        disableRequests();
        setReason(value);
    }, []);

    React.useEffect(() => {
        if (isStatic || !sessionId) {
            return undefined;
        }

        let stopped = false;
        const timer = window.setInterval(async () => {
            const alive = await checkSession(sessionId);
            if (!alive && !stopped) {
                stopped = true;
                window.clearInterval(timer);
                expire('session');
            }
        }, sessionCheckInterval);

        return () => {
            stopped = true;
            window.clearInterval(timer);
        };
    }, [sessionId, expire]);

    React.useEffect(() => {
        const minutes = Number(idleTimeout);
        if (!(minutes > 0)) {
            return undefined;
        }

        let timer;
        const stop = () => {
            window.clearTimeout(timer);
            for (const name of activityEvents) {
                window.removeEventListener(name, reset, true);
            }
        };

        function reset() {
            window.clearTimeout(timer);
            timer = window.setTimeout(() => {
                stop();
                expire('idle');
            }, minutes * 60000);
        }

        for (const name of activityEvents) {
            window.addEventListener(name, reset, { capture: true, passive: true });
        }

        reset();
        return stop;
    }, [idleTimeout, expire]);

    return reason;
}

function ExpiryDialog({ reason, sessionTimeout }) {
    if (!reason) {
        return null;
    }

    let message;
    if (reason === 'idle') {
        message = <DialogContentText>This page has been disabled due to it being idle.</DialogContentText>;
    } else if (sessionTimeout) {
        message = renderContent(sessionTimeout);
    } else {
        message = <DialogContentText>Your session has timed out.</DialogContentText>;
    }

    return (
        <Dialog open disableEscapeKeyDown aria-labelledby="psu-expiry-title">
            <DialogTitle id="psu-expiry-title">{reason === 'idle' ? 'Page disabled' : 'Session timed out'}</DialogTitle>
            <DialogContent>{message}</DialogContent>
            <DialogActions>
                <Button onClick={refresh}>Refresh Page</Button>
            </DialogActions>
        </Dialog>
    );
}

function ConnectionIndicators() {
    const status = useStore(hubStatus);

    return (
        <>
            {status === 'reconnecting' && (
                <LinearProgress
                    aria-label="Reconnecting to the app"
                    sx={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: (theme) => theme.zIndex.tooltip + 1 }}
                />
            )}
            <Dialog open={status === 'failed'} disableEscapeKeyDown aria-labelledby="psu-connection-title">
                <DialogTitle id="psu-connection-title">Unable to connect to the app</DialogTitle>
                <DialogContent>
                    <DialogContentText>The connection to the app was lost. Refresh the page to try again.</DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={refresh}>Refresh Page</Button>
                </DialogActions>
            </Dialog>
        </>
    );
}

function DeveloperLicenseNote() {
    return (
        <Typography
            variant="caption"
            sx={{ position: 'fixed', right: 8, bottom: 4, color: 'error.main', pointerEvents: 'none', zIndex: (theme) => theme.zIndex.snackbar }}
        >
            This instance is running a developer license.
        </Typography>
    );
}

function ReadyApp({ context }) {
    const status = useStore(appStatus);
    const reason = useExpiry(context.sessionId, context.idleTimeout);

    return (
        <AppContext.Provider value={context}>
            <ErrorBoundary>{status === 'notRunning' ? <NotRunningView /> : <Router />}</ErrorBoundary>
            <FeedbackHost />
            <ConnectionIndicators />
            <ExpiryDialog reason={reason} sessionTimeout={context.app.sessionTimeout} />
            {context.developerLicense && <DeveloperLicenseNote />}
        </AppContext.Provider>
    );
}

async function bootstrap(setBoot) {
    let data;
    try {
        data = await fetchGet(`/api/internal/dashboard${isStatic ? '.json' : ''}`);
    } catch (error) {
        setBoot({ status: 'loadError', error: error.message });
        return;
    }

    const app = data?.dashboard;
    if (!app || typeof app !== 'object' || app.error) {
        setBoot({ status: 'scriptError', error: app?.error || 'The app did not return a definition.' });
        return;
    }

    setConnectionId(data.pageId);
    initTheme(app);
    injectAssets(app);
    setBoot({ status: 'connecting', themed: true });

    if (!isStatic && data.sessionId) {
        try {
            await startHub({ sessionId: data.sessionId, pageId: data.pageId, appName: data.dashboardName });
        } catch {
            // Without the failed status the hub reloads the page once, so the loading view stays until then.
            if (hubStatus.get() === 'failed') {
                setBoot({ status: 'connectionError', themed: true });
            }

            return;
        }
    }

    setBoot({
        status: 'ready',
        themed: true,
        context: {
            app,
            pages: normalizePages(app.pages),
            user: data.user,
            roles: toArray(data.roles),
            sessionId: data.sessionId,
            pageId: data.pageId,
            authType: data.authType,
            dashboardName: data.dashboardName,
            developerLicense: Boolean(data.developerLicense),
            idleTimeout: data.idleTimeout,
        },
    });
}

export default function App() {
    const [boot, setBoot] = React.useState({ status: 'loading' });
    const status = useStore(appStatus);

    React.useEffect(() => {
        bootstrap(setBoot);
    }, []);

    let content;
    if (boot.status === 'ready') {
        content = <ReadyApp context={boot.context} />;
    } else if (status === 'notAuthorized') {
        content = <NotAuthorizedAppView />;
    } else if (status === 'notRunning') {
        content = <NotRunningView />;
    } else if (boot.status === 'scriptError') {
        content = <ScriptErrorView error={boot.error} />;
    } else if (boot.status === 'connectionError') {
        content = <ConnectionErrorView />;
    } else if (boot.status === 'loadError') {
        content = <LoadErrorView error={boot.error} />;
    } else {
        content = <LoadingView />;
    }

    if (boot.themed) {
        return <AppThemeProvider>{content}</AppThemeProvider>;
    }

    return (
        <>
            <CssBaseline />
            {content}
        </>
    );
}
