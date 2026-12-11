import * as React from 'react';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { fetchElement, getErrorMessage, isErrorResult } from '../api.js';
import { register } from '../registry.js';
import { renderContent } from '../render.jsx';

export default function PsuDynamic({ id, autoRefresh, autoRefreshInterval, loadingComponent }) {
    const [state, setState] = React.useState({ loaded: false, content: null, error: null });
    const version = React.useRef(0);
    const latestLoad = React.useRef(Promise.resolve());

    const load = React.useCallback(() => {
        const current = ++version.current;
        const request = (async () => {
            try {
                const result = await fetchElement(id);
                if (current !== version.current) {
                    return;
                }

                if (isErrorResult(result)) {
                    setState({ loaded: true, content: null, error: getErrorMessage(result) });
                } else {
                    setState({ loaded: true, content: result, error: null });
                }
            } catch (error) {
                if (current === version.current) {
                    setState({ loaded: true, content: null, error: error.message });
                }
            }
        })();
        latestLoad.current = request;
        return request;
    }, [id]);

    React.useEffect(() => {
        load();
    }, [load]);

    React.useEffect(() => register(id, (type) => {
        if (type === 'syncElement') {
            load();
            return true;
        }

        return undefined;
    }), [id, load]);

    React.useEffect(() => {
        if (!autoRefresh) {
            return undefined;
        }

        let cancelled = false;
        let timer;
        const waitForLoad = async () => {
            let request;
            do {
                request = latestLoad.current;
                await request;
            } while (request !== latestLoad.current);
        };
        const schedule = async () => {
            await waitForLoad();
            if (cancelled) {
                return;
            }

            timer = setTimeout(async () => {
                await waitForLoad();
                if (cancelled) {
                    return;
                }

                await load();
                if (!cancelled) {
                    schedule();
                }
            }, Math.max(1, autoRefreshInterval ?? 10) * 1000);
        };
        schedule();
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [autoRefresh, autoRefreshInterval, load]);

    let children;
    if (!state.loaded) {
        children = loadingComponent ?? <CircularProgress size={24} />;
    } else if (state.error) {
        children = <Alert severity="error">{state.error}</Alert>;
    } else {
        children = renderContent(state.content);
    }

    return (
        <div id={id} style={{ display: 'contents' }}>
            {children}
        </div>
    );
}
