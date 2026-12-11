function getMeta(name) {
    const meta = document.querySelector(`meta[name="${name}"]`);
    return meta?.getAttribute('content') ?? '';
}

function readDashboardId() {
    // The Vite dev server serves an index.html without a server-assigned id, so let developers pick the app to proxy.
    if (import.meta.env.DEV) {
        try {
            const stored = localStorage.getItem('ud-dashboard');
            if (stored) {
                return stored;
            }
        } catch {
            // Storage can be unavailable in private browsing.
        }
    }

    return getMeta('ud-dashboard');
}

export const apiPath = getMeta('baseurl').replace(/\/$/, '');
export const dashboardId = readDashboardId();
export const isStatic = getMeta('x-psu-static') === 'true';
export const basePath = new URL(document.baseURI).pathname.replace(/\/$/, '');
export const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export function storageKey(name) {
    return `dashboard:${dashboardId}:${name}`;
}
