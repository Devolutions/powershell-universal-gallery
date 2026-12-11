export function value(row, field) {
    return Object.hasOwn(row, field) ? row[field] : null;
}

export function display(cell) {
    if (cell == null) return '(Missing)';
    if (cell === '') return '(Empty)';
    return typeof cell === 'object' ? JSON.stringify(cell) : String(cell);
}

export function choices(rows, field) {
    const options = new Map();
    for (const row of rows) {
        const cell = value(row, field);
        options.set(JSON.stringify(cell), display(cell));
    }
    return [...options].sort((a, b) => a[1].localeCompare(b[1], undefined, { numeric: true }));
}

export function filterRows(rows, selections, search) {
    const term = search.trim().toLocaleLowerCase();
    if (!term && !selections.size) return rows;
    return rows.filter(row => {
        for (const [field, key] of selections) {
            if (JSON.stringify(value(row, field)) !== key) return false;
        }
        return !term || Object.values(row).some(cell => cell != null && display(cell).toLocaleLowerCase().includes(term));
    });
}

function numeric(cell) {
    if (typeof cell !== 'number' && !(typeof cell === 'string' && cell.trim())) return null;
    const number = Number(cell);
    return Number.isFinite(number) ? number : null;
}

export function summarize(rows, op, field) {
    if (op === 'count') return rows.length;
    let total = 0, count = 0, min = Infinity, max = -Infinity;
    for (const row of rows) {
        const number = numeric(value(row, field));
        if (number === null) continue;
        count++;
        total += number;
        min = Math.min(min, number);
        max = Math.max(max, number);
    }
    if (!count) return null;
    return { sum: total, average: total / count, min, max }[op];
}

export function chartData(rows, { x, y, aggregate, chartType }) {
    const dimension = cell => chartType === 'scatter' ? numeric(cell) : display(cell);
    if (aggregate === 'none') {
        return rows.map(row => ({
            x: dimension(value(row, x)),
            ...Object.fromEntries(y.map((field, i) => [`v${i}`, numeric(value(row, field))])),
        }));
    }
    const groups = new Map();
    for (const row of rows) {
        const cell = value(row, x);
        const key = JSON.stringify(cell);
        if (!groups.has(key)) groups.set(key, { x: dimension(cell), rows: [] });
        groups.get(key).rows.push(row);
    }
    return Array.from(groups.values(), group => ({
        x: group.x,
        ...Object.fromEntries((aggregate === 'count' ? ['Count'] : y).map((field, i) => [
            `v${i}`, summarize(group.rows, aggregate, field),
        ])),
    }));
}

export function checkFields(rows, report) {
    if (!rows.length) return;
    const missing = new Set(report.filters);
    for (const view of report.views) {
        for (const key of [view.x, view.field, ...(view.y ?? []), ...(view.columns ?? [])]) {
            if (key) missing.add(key);
        }
    }
    for (const row of rows) {
        for (const field of missing) if (Object.hasOwn(row, field)) missing.delete(field);
        if (!missing.size) return;
    }
    throw new Error(`Fields not found in DataSource: ${[...missing].join(', ')}. Check the spelling and case.`);
}

export async function loadRows(readPage, onProgress) {
    const rows = [];
    let total;
    do {
        const result = await readPage(rows.length);
        // PSU can wrap a single endpoint result in an array.
        const page = Array.isArray(result) && result.length === 1 ? result[0] : result;
        if (page?.type === 'error') {
            throw new Error(page.errorRecords?.map(record => record.message || record.location).join('\n') || 'DataSource failed.');
        }
        if (!page || page.offset !== rows.length || !Number.isSafeInteger(page.total) || page.total < 0 ||
            (total !== undefined && total !== page.total) || typeof page.rowsJson !== 'string') {
            throw new Error('Invalid dashboard data page. Reload to start a new snapshot.');
        }
        const batch = JSON.parse(page.rowsJson);
        total = page.total;
        if (!Array.isArray(batch) || !batch.every(row => row && typeof row === 'object' && !Array.isArray(row)) ||
            rows.length + batch.length > total || (!batch.length && rows.length < total)) {
            throw new Error('DataSource returned an incomplete or invalid page of records.');
        }
        for (const row of batch) rows.push(row);
        onProgress?.(rows.length, total);
    } while (rows.length < total);
    return rows;
}
