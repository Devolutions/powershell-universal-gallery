import * as React from 'react';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { fetchElement, getErrorMessage, isErrorResult } from '../api.js';
import { register } from '../registry.js';
import { renderContent } from '../render.jsx';

export default function PsuDynamic({ id, autoRefresh, autoRefreshInterval, loadingComponent }) {
    const [state, setState] = React.useState({ loaded: false, content: null, error: null });
    const version = React.useRef(0);

    const load = React.useCallback(async () => {
        const current = ++version.current;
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

        const timer = setInterval(load, Math.max(1, autoRefreshInterval ?? 10) * 1000);
        return () => clearInterval(timer);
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
