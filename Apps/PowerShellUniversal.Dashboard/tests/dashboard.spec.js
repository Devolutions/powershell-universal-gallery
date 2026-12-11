import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const file = path => fileURLToPath(new URL(path, import.meta.url));
const base = '/hosting-base';
const route = `${base}/orders/`;
let fixture;
test.beforeAll(() => {
    fixture = JSON.parse(execFileSync('pwsh', ['-NoProfile', '-File', file('./Test-Module.ps1'), '-Fixture'], { encoding: 'utf8' }));
});

// Serve the real build and PowerShell wire payloads, replacing only PSU's HTTP and hub transports.
async function open(page, mode, boot = fixture.dashboard) {
    const reads = [];
    const events = [];
    const isStatic = mode === 'static';
    await page.routeWebSocket('**/dashboardhub?*', socket => {
        expect(isStatic).toBe(false);
        const query = new URL(socket.url()).searchParams;
        expect([query.get('dashboardid'), query.get('sessionid'), query.get('pageid')]).toEqual(['27', 'session', 'page']);
        socket.onMessage(frame => {
            const message = JSON.parse(frame.toString().split('\x1e')[0]);
            if (message.protocol) socket.send('{}\x1e');
            else if (message.type === 1) events.push(message);
        });
    });
    await page.route('http://dashboard.test/**', async handler => {
        const req = handler.request();
        const { pathname } = new URL(req.url());
        if (pathname === route) {
            const template = await readFile(file('../output/wwwroot/index.html'), 'utf8');
            return handler.fulfill({ contentType: 'text/html', body: template.replace('<base href="/">', `<base href="${route}">`)
                .replace('name="baseurl" content=""', `name="baseurl" content="${base}"`)
                .replace('name="ud-dashboard" content="1"', 'name="ud-dashboard" content="27"')
                .replace('name="x-psu-static" content="false"', `name="x-psu-static" content="${isStatic}"`) });
        }
        if (pathname.startsWith(`${route}assets/`)) return handler.fulfill({ path: file(`../output/wwwroot/${pathname.slice(route.length)}`) });
        if (pathname === `${route}favicon.ico`) return handler.fulfill({ status: 204 });
        if (pathname === `${base}/dashboardhub/negotiate` && !isStatic) return handler.fulfill({ json: {
            negotiateVersion: 1, connectionId: 'connection', connectionToken: 'token',
            availableTransports: [{ transport: 'WebSockets', transferFormats: ['Text'] }],
        } });
        expect(req.headers().dashboardid).toBe('27');
        if (pathname === `${base}/api/internal/dashboard${isStatic ? '.json' : ''}`) {
            return handler.fulfill({ json: { dashboard: boot, ...(isStatic ? {} : { pageId: 'page', sessionId: 'session' }) } });
        }
        expect(pathname).toBe(`${base}/api/internal/component/element/${fixture.dashboard.report.sourceId}${isStatic ? '.json' : ''}`);
        if (isStatic) {
            expect(req.method()).toBe('GET');
            reads.push('static');
            return handler.fulfill({ json: [fixture.snapshot] });
        }
        expect(req.method()).toBe('POST');
        expect(req.headers().udconnectionid).toBe('page');
        const { offset } = req.postDataJSON();
        reads.push(offset);
        return handler.fulfill({ json: [fixture.batches.find(batch => batch.offset === offset)] });
    });
    await page.goto(`http://dashboard.test${route}`);
    return { reads, events };
}

for (const mode of ['live', 'static']) {
    test(`${mode}: all views share filters, only details are paged, and controls make no callbacks`, async ({ page }) => {
        const errors = [];
        page.on('pageerror', err => errors.push(err.message));
        const { reads, events } = await open(page, mode);
        const metric = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Total revenue' }) });
        await expect(metric).toContainText('501,501');
        await expect(page.locator('.recharts-surface').first()).toBeVisible();
        await page.getByRole('button', { name: 'Next' }).click();
        await expect(page.getByText('Page 2 of 501')).toBeVisible();
        await page.getByRole('combobox').selectOption({ label: 'West' });
        await expect(page.getByText('Page 1 of 2')).toBeVisible();
        await expect(metric).toContainText('3,000');
        await expect(page.getByRole('group', { name: 'Bar revenue' })).toContainText('West');
        await expect(page.getByRole('group', { name: 'Bar revenue' })).not.toContainText('East');
        const table = page.getByRole('table');
        await table.getByRole('button', { name: 'Revenue' }).click();
        await expect(table.getByRole('row').nth(1)).toContainText('Order 1001');
        await page.getByRole('button', { name: 'Next' }).click();
        await expect(table.getByRole('row').nth(1)).toContainText('Order 999');
        await expect(metric).toContainText('3,000');
        await page.getByRole('searchbox').fill('order 1001');
        await expect(metric).toContainText('1,001');
        await page.getByRole('searchbox').fill('nothing');
        await expect(page.getByText('No records match the current filters.')).toBeVisible();
        await page.getByRole('button', { name: 'Clear filters' }).click();
        await expect(metric).toContainText('501,501');
        expect(reads).toEqual(mode === 'static' ? ['static'] : [0, 1000]);
        expect(events).toEqual([]);
        expect(errors).toEqual([]);
    });
}

test('a substituted maintenance page never opens the configured source', async ({ page }) => {
    const { reads } = await open(page, 'live', { ...fixture.dashboard, pages: [{ id: 'maintenance', title: 'Under maintenance' }] });
    await expect(page.getByRole('alert')).toHaveText('Under maintenance');
    expect(reads).toEqual([]);
});
