import * as React from 'react';
import { appStatus, getErrorMessage, isErrorResult } from '../api.js';
import { register } from '../registry.js';
import { fetchEndpoint } from './pages.js';

// Loads the output of a server endpoint. The previous output stays available while the next one loads, and
// Sync-MUIElement with the endpoint id loads it again.
export function useEndpoint(id, query, enabled = true) {
    const key = enabled && id ? `${id}?${query ?? ''}` : null;
    const [state, setState] = React.useState({ key: null, content: null, error: null, forbidden: false });
    const version = React.useRef(0);

    const load = React.useCallback(async () => {
        const current = ++version.current;
        if (!key) {
            setState({ key: null, content: null, error: null, forbidden: false });
            return;
        }

        try {
            const result = await fetchEndpoint(id, query);
            if (current !== version.current) {
                return;
            }

            if (isErrorResult(result)) {
                setState({ key, content: null, error: getErrorMessage(result), forbidden: false });
            } else {
                setState({ key, content: result, error: null, forbidden: false });
            }
        } catch (error) {
            if (current !== version.current) {
                return;
            }

            // A 403 marks the whole app as not authorized; only this endpoint is, so the status is cleared again.
            const forbidden = appStatus.get() === 'notAuthorized';
            if (forbidden) {
                appStatus.set(null);
            }

            setState({ key, content: null, error: error.message, forbidden });
        }
    }, [key]);

    React.useEffect(() => {
        load();
    }, [load]);

    React.useEffect(() => {
        if (!key) {
            return undefined;
        }

        return register(id, (type) => {
            if (type === 'syncElement') {
                load();
                return true;
            }

            return undefined;
        });
    }, [key, load]);

    return { ...state, loaded: key !== null && state.key === key, reload: load };
}
