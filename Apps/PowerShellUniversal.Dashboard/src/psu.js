import { HubConnectionBuilder } from '@microsoft/signalr';
import { checkFields, loadRows } from './data.js';

const meta = name => document.querySelector(`meta[name="${name}"]`).content;
const base = meta('baseurl').replace(/\/$/, '');
const dashboardid = meta('ud-dashboard');
const isStatic = meta('x-psu-static') === 'true';
const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

async function request(path, options = {}) {
    const response = await fetch(base + path, {
        ...options,
        credentials: 'include',
        headers: { dashboardid, 'x-timezone': timezone, windowLocation: location.href, ...options.headers },
    });
    if (response.status === 401 || response.headers.has('UDAUTH')) {
        throw new Error('Sign in to PowerShell Universal and reload this dashboard.');
    }
    if (response.status === 403) throw new Error('You do not have access to this dashboard.');
    if (!response.ok) throw new Error(`Dashboard request failed (${response.status} ${response.statusText}).`);
    const text = await response.text();
    if (text === 'notrunning' || text === '"notrunning"') throw new Error('This dashboard is not running.');
    return JSON.parse(text);
}

export async function loadDashboard(onProgress, onDisconnect) {
    const boot = await request(`/api/internal/dashboard${isStatic ? '.json' : ''}`);
    if (boot?.error || boot?.dashboard?.error) throw new Error(String(boot.error || boot.dashboard.error));
    const app = boot?.dashboard;
    const page = app?.pages?.[0];
    if (!page || !app.report || page.id !== app.report.sourceId) {
        // PSU may replace the configured page during maintenance. Never run its original source then.
        throw new Error(page?.title || page?.name || 'The dashboard page is unavailable.');
    }
    let connection;
    const path = `/api/internal/component/element/${encodeURIComponent(page.id)}`;
    if (!isStatic) {
        if (!boot.pageId || !boot.sessionId) throw new Error('PSU did not start a dashboard session.');
        const query = new URLSearchParams({ dashboardid, pageid: boot.pageId, sessionid: boot.sessionId, timezone });
        connection = new HubConnectionBuilder().withUrl(`${base}/dashboardhub?${query}`, { withCredentials: true }).build();
        connection.on('ping', () => 'pong');
        connection.on('setConnectionId', () => {});
        connection.on('refresh', () => location.reload());
        connection.onclose(() => onDisconnect('The dashboard connection closed. Reload to start a new session.'));
        await connection.start();
    }
    try {
        const rows = await loadRows(offset => {
            if (isStatic) {
                if (offset) throw new Error('Static export does not contain the entire snapshot.');
                return request(`${path}.json`);
            }
            return request(path, {
                method: 'POST',
                // Like the MUI client, identify the logical page registered on the hub, not its transport token.
                headers: { UDConnectionId: boot.pageId, 'Content-Type': 'application/json' },
                body: JSON.stringify({ offset }),
            });
        }, onProgress);
        checkFields(rows, app.report);
        return { title: app.title, report: app.report, rows };
    } catch (error) {
        await connection?.stop();
        throw error;
    }
}
