import { useSyncExternalStore } from 'react';
import { basePath } from './config.js';

const listeners = new Set();

function notify() {
    for (const listener of listeners) {
        listener();
    }
}

window.addEventListener('popstate', notify);

function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

function getSnapshot() {
    return window.location.pathname + window.location.search;
}

// The path of the current page relative to the app base, for example /Home.
export function getAppPath() {
    let path = window.location.pathname;
    if (basePath && path.toLowerCase().startsWith(basePath.toLowerCase())) {
        path = path.slice(basePath.length);
    }

    return path.startsWith('/') ? path : `/${path}`;
}

export function toBrowserPath(appPath) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(appPath) || appPath.startsWith('//')) {
        return appPath;
    }

    return basePath + (appPath.startsWith('/') ? appPath : `/${appPath}`);
}

export function navigate(appPath, { replace = false } = {}) {
    const target = toBrowserPath(appPath);
    if (replace) {
        window.history.replaceState(null, '', target);
    } else {
        window.history.pushState(null, '', target);
    }

    notify();
    window.scrollTo(0, 0);
}

export function useLocation() {
    const value = useSyncExternalStore(subscribe, getSnapshot);
    return { key: value, path: getAppPath(), search: window.location.search };
}

function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Matches /users/:id style routes. Returns the route params, or null when the path does not match.
export function matchRoute(pattern, path) {
    if (!pattern) {
        return null;
    }

    const names = [];
    const source = pattern
        .replace(/\/+$/, '')
        .split('/')
        .map((segment) => {
            if (segment.startsWith(':')) {
                const optional = segment.endsWith('?');
                names.push(segment.slice(1, optional ? -1 : undefined));
                return optional ? '(?:/([^/]*))?' : '/([^/]+)';
            }

            return segment === '' ? '' : `/${escapeRegex(segment)}`;
        })
        .join('');

    const match = new RegExp(`^${source || ''}/?$`, 'i').exec(path === '/' ? '/' : path.replace(/\/+$/, ''));
    if (!match) {
        return null;
    }

    const params = {};
    names.forEach((name, index) => {
        if (match[index + 1] !== undefined) {
            params[name] = decodeURIComponent(match[index + 1]);
        }
    });

    return params;
}
