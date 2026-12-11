import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { choices, filterRows, summarize } from './data.js';
import { loadDashboard } from './psu.js';
import Chart from './Chart.jsx';
import Table from './Table.jsx';
import './style.css';

const count = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

function Dashboard({ title, report, rows }) {
    const [selections, select] = useState(new Map());
    const [search, setSearch] = useState('');
    const facets = useMemo(() => report.filters.map(field => [field, choices(rows, field)]), [report.filters, rows]);
    const matches = useMemo(() => filterRows(rows, selections, search), [rows, selections, search]);
    const canFilter = report.search || facets.length > 0;
    const clear = () => { select(new Map()); setSearch(''); };

    return <main className="min-h-screen bg-base-200 p-4 md:p-8">
        <div className="mx-auto max-w-7xl">
            <header className="mb-6">
                <h1 className="text-3xl font-semibold">{title}</h1>
                <p className="mt-1 text-base-content/70" role="status">{count.format(matches.length)} of {count.format(rows.length)} records</p>
            </header>
            {canFilter && <section aria-label="Dashboard controls" className="mb-6 flex flex-wrap items-end gap-3">
                {report.search && <label>Search<input className="input block" type="search" value={search}
                    placeholder="Search records" onChange={event => setSearch(event.target.value)} /></label>}
                {facets.map(([field, options]) => <label key={field}>{field}
                    <select className="select block" value={selections.get(field) ?? ''} onChange={event => {
                        const next = new Map(selections);
                        if (event.target.value) next.set(field, event.target.value);
                        else next.delete(field);
                        select(next);
                    }}>
                        <option value="">All values</option>
                        {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
                    </select>
                </label>)}
                <button className="btn" disabled={!selections.size && !search} onClick={clear}>Clear filters</button>
            </section>}
            {!matches.length && <p className="mb-4">{rows.length ? 'No records match the current filters.' : 'The data source returned no records.'}</p>}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {report.views.map((view, i) => {
                    const span = { table: 'md:col-span-2 xl:col-span-4', chart: 'xl:col-span-2', metric: '' }[view.kind];
                    const metric = view.kind === 'metric' && summarize(matches, view.aggregate, view.field);
                    return <section key={i} className={`card min-w-0 bg-base-100 shadow-sm ${span}`}>
                        <div className="card-body">
                            <h2 className="card-title">{view.title}</h2>
                            {view.kind === 'metric' && <p className="text-3xl font-semibold tabular-nums">{metric === null ? 'No data' : count.format(metric)}</p>}
                            {view.kind === 'chart' && <Chart view={view} rows={matches} />}
                            {view.kind === 'table' && <Table view={view} rows={matches} paging={report.paging} pageSize={report.pageSize} />}
                        </div>
                    </section>;
                })}
            </div>
        </div>
    </main>;
}

const root = createRoot(document.getElementById('root'));
function showError(message) {
    root.render(<main className="mx-auto max-w-xl p-8">
        <h1 className="text-2xl font-semibold">Dashboard unavailable</h1>
        <p role="alert" className="my-4 whitespace-pre-wrap">{message}</p>
        <button className="btn" onClick={() => location.reload()}>Reload dashboard</button>
    </main>);
}
const progress = text => root.render(<main className="p-8" role="status">{text}</main>);
progress('Opening dashboard...');
loadDashboard((n, total) => progress(`Loading dashboard: ${n} of ${total} records`), showError)
    .then(dashboard => root.render(<Dashboard {...dashboard} />))
    .catch(error => showError(error.message));
