import { useSyncExternalStore } from 'react';

// A minimal external store for state shared between the hub handlers and React.
export function createStore(initial) {
    let value = initial;
    const listeners = new Set();

    return {
        get: () => value,
        set(next) {
            value = typeof next === 'function' ? next(value) : next;
            for (const listener of listeners) {
                listener();
            }
        },
        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
    };
}

export function useStore(store) {
    return useSyncExternalStore(store.subscribe, store.get);
}
