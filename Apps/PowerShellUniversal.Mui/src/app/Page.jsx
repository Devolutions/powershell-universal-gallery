import * as React from 'react';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { renderContent } from '../render.jsx';
import { navigate, toBrowserPath, useLocation } from '../router.js';
import AppShell from './AppShell.jsx';
import { useApp } from './context.js';
import ErrorBoundary from './ErrorBoundary.jsx';
import { buildQuery, formatDocumentTitle, hasAccess, normalizeLayoutValue, resolvePage, resultToText } from './pages.js';
import { useEndpoint } from './useEndpoint.js';

function PageSkeleton() {
    return (
        <Stack spacing={1} aria-busy="true" aria-label="Loading">
            {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} variant="rounded" height={index === 0 ? 48 : 24} width={index % 3 === 2 ? '60%' : '100%'} />
            ))}
        </Stack>
    );
}

function lowercase(value) {
    return typeof value === 'string' && value !== '' ? value.toLowerCase() : null;
}

// Shows the output of an app-level endpoint, or the built-in view when the app does not define one.
function EndpointView({ id, enabled, fallback }) {
    const result = useEndpoint(id, '', enabled);
    if (!enabled) {
        return fallback;
    }

    if (!result.loaded) {
        return <PageSkeleton />;
    }

    if (result.error) {
        return fallback;
    }

    return renderContent(result.content);
}

function NotFoundView() {
    const { app } = useApp();
    const fallback = (
        <Box sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h3" component="h1" gutterBottom>
                404
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
                The page you are looking for does not exist.
            </Typography>
            <Button href={toBrowserPath('/')} onClick={(event) => {
                event.preventDefault();
                navigate('/');
            }}>
                Go to the home page
            </Button>
        </Box>
    );

    return <EndpointView id="PageNotFound" enabled={Boolean(app.pageNotFound)} fallback={fallback} />;
}

export function NotAuthorizedView() {
    const { app } = useApp();
    const fallback = (
        <Alert severity="warning">
            <AlertTitle>Not authorized</AlertTitle>
            You are not authorized to view this page.
        </Alert>
    );

    return <EndpointView id="NotAuthorized" enabled={Boolean(app.notAuthorized)} fallback={fallback} />;
}

function PageContent({ page, query }) {
    const result = useEndpoint(page.id, query);

    if (!result.loaded) {
        return <PageSkeleton />;
    }

    if (result.forbidden) {
        return <NotAuthorizedView />;
    }

    if (result.error) {
        return (
            <Card variant="outlined" sx={{ borderColor: 'error.main' }}>
                <CardHeader title="An error occurred on this page" slotProps={{ title: { color: 'error', variant: 'h6' } }} />
                <CardContent>
                    <Typography component="pre" variant="body2" sx={{ m: 0, whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
                        {result.error}
                    </Typography>
                </CardContent>
            </Card>
        );
    }

    return renderContent(result.content);
}

// Picks the page for the current URL and renders it inside the shell.
export default function Router() {
    const { app, pages, roles } = useApp();
    const location = useLocation();
    const { page, params, home } = React.useMemo(() => resolvePage(pages, location.path), [pages, location.path]);

    // The home page opens at its own URL, unless that URL needs route parameters.
    const redirect = Boolean(home && page && !page.url.includes(':') && page.url !== '/');
    let status = 'page';
    if (redirect) {
        status = 'redirect';
    } else if (!page) {
        status = 'notFound';
    } else if (!hasAccess(page.role, roles)) {
        status = 'denied';
    }

    const current = status === 'page' ? page : null;
    const query = current ? buildQuery(params, location.search) : '';

    React.useEffect(() => {
        if (redirect) {
            navigate(page.url + location.search, { replace: true });
        }
    }, [redirect, page, location.search]);

    const titleResult = useEndpoint(current ? `title${current.id}` : null, query, Boolean(current?.loadTitle));
    const loadedTitle = titleResult.loaded ? resultToText(titleResult.content) : null;
    const pageTitle = current ? loadedTitle || current.title || current.name : null;
    const title = pageTitle || app.title;

    React.useEffect(() => {
        if (!redirect) {
            document.title = formatDocumentTitle(pageTitle, app.title);
        }
    }, [redirect, pageTitle, app.title]);

    const settings = {
        path: location.path,
        query,
        title,
        blank: Boolean(current?.blank),
        hideNavigation: Boolean(current?.hideNavigation || app.hideNavigation),
        hideUserName: Boolean(current?.hideUserName || app.hideUserName),
        navigationLayout: current?.navigationLayout ?? normalizeLayoutValue(app.navigationLayout) ?? 'temporary',
        logo: current?.logo ?? app.logo ?? null,
        headerPosition: lowercase(current?.headerPosition) ?? lowercase(app.headerPosition) ?? 'sticky',
        headerColor: current?.headerColor ?? app.headerColor ?? null,
        headerBackgroundColor: current?.headerBackgroundColor ?? app.headerBackgroundColor ?? null,
        navigation: current?.navigation ?? null,
        navigationEndpoint: current?.loadNavigation ? `nav${current.id}` : null,
        headerContentEndpoint: current?.headerContent ? `headerContent${current.id}` : null,
    };

    let body = null;
    if (status === 'notFound') {
        body = <NotFoundView />;
    } else if (status === 'denied') {
        body = <NotAuthorizedView />;
    } else if (status === 'page') {
        body = <PageContent key={location.key} page={page} query={query} />;
    }

    return (
        <AppShell settings={settings}>
            <ErrorBoundary key={location.key}>{body}</ErrorBoundary>
        </AppShell>
    );
}
