import { fetchGet } from '../api.js';
import { isStatic } from '../config.js';
import { matchRoute } from '../router.js';

export function toArray(value) {
    if (value === null || value === undefined) {
        return [];
    }

    return Array.isArray(value) ? value : [value];
}

function normalizeRoles(value) {
    return toArray(value).filter((role) => typeof role === 'string' && role !== '');
}

export function isAdministrator(roles) {
    return normalizeRoles(roles).some((role) => role.toLowerCase() === 'administrator');
}

// Content without roles is open to every user. Administrators can open everything.
export function hasAccess(required, userRoles) {
    const roles = normalizeRoles(required);
    if (roles.length === 0 || isAdministrator(userRoles)) {
        return true;
    }

    const granted = new Set(normalizeRoles(userRoles).map((role) => role.toLowerCase()));
    return roles.some((role) => granted.has(role.toLowerCase()));
}

function urlFromName(name) {
    const path = String(name ?? '')
        .replace(/ /g, '-')
        .replace(/#/g, '_')
        .replace(/[%']/g, '-')
        .replace(/^\/+|\/+$/g, '');

    return `/${path}`;
}

function normalizeLayout(value) {
    const layout = typeof value === 'string' ? value.toLowerCase() : '';
    return layout === 'permanent' || layout === 'temporary' ? layout : null;
}

// Pages created with New-UDPage or by the maintenance override can lack the leading slash and use other casing.
export function normalizePages(pages) {
    return toArray(pages)
        .filter((page) => page && typeof page === 'object' && page.id)
        .map((page) => {
            let url = typeof page.url === 'string' && page.url.trim() !== '' ? page.url.trim() : urlFromName(page.name);
            if (!url.startsWith('/')) {
                url = `/${url}`;
            }

            return {
                ...page,
                url,
                navigationLayout: normalizeLayout(page.navigationLayout),
                headerPosition: typeof page.headerPosition === 'string' ? page.headerPosition.toLowerCase() : null,
            };
        });
}

export function normalizeLayoutValue(value) {
    return normalizeLayout(value);
}

// Finds the page that matches the path. The root URL opens the default home page.
export function resolvePage(pages, path) {
    for (const page of pages) {
        const params = matchRoute(page.url, path);
        if (params) {
            return { page, params };
        }
    }

    if (path === '/' || path === '') {
        const home = pages.find((page) => page.defaultHomePage) ?? pages[0];
        if (home) {
            return { page: home, params: {}, home: true };
        }
    }

    return { page: null, params: {} };
}

export function buildQuery(params, search) {
    const values = { query: 'true' };
    for (const [key, value] of new URLSearchParams(search)) {
        values[key] = value;
    }

    for (const [key, value] of Object.entries(params ?? {})) {
        values[key] = value;
    }

    return Object.entries(values)
        .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
        .join('&');
}

// Static apps are exported to files, so each endpoint is a .json file.
export function fetchEndpoint(id, query) {
    const suffix = isStatic ? '.json' : '';
    const search = query ? `?${query}` : '';
    return fetchGet(`/api/internal/component/element/${encodeURIComponent(id)}${suffix}${search}`);
}

export function formatDocumentTitle(pageTitle, appTitle) {
    if (!pageTitle) {
        return appTitle || 'PowerShell Universal';
    }

    if (!appTitle || pageTitle === appTitle) {
        return pageTitle;
    }

    return `${pageTitle} | ${appTitle}`;
}

// The first string in an endpoint result, used for titles loaded by a script block.
export function resultToText(result) {
    const items = toArray(result);
    const text = items.find((item) => typeof item === 'string' || typeof item === 'number');
    return text === undefined ? null : String(text);
}
