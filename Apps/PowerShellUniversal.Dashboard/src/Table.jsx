import React, { useMemo, useState } from 'react';
import { flexRender, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table';
import { display, value } from './data.js';

export default function Table({ view, rows, paging, pageSize }) {
    const columns = useMemo(() => view.columns.map((name, i) => ({
        id: `c${i}`, header: name, accessorFn: row => value(row, name),
        cell: cell => display(cell.getValue()),
    })), [view]);
    const [sorting, setSorting] = useState([]);
    const table = useReactTable({
        data: rows, columns, state: { sorting }, onSortingChange: setSorting,
        initialState: { pagination: { pageIndex: 0, pageSize } },
        getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: paging ? getPaginationRowModel() : undefined,
    });
    return <>
        <div className="overflow-x-auto">
            <table className="table table-zebra" aria-label={view.title}>
                <thead><tr>{table.getFlatHeaders().map(h => {
                    const sort = h.column.getIsSorted();
                    return <th key={h.id} scope="col" aria-sort={sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : 'none'}>
                        <button className="cursor-pointer" onClick={h.column.getToggleSortingHandler()}>
                            {h.column.columnDef.header}{sort === 'asc' ? ' ↑' : sort === 'desc' ? ' ↓' : ''}
                        </button>
                    </th>;
                })}</tr></thead>
                <tbody>{table.getRowModel().rows.map(row => <tr key={row.id}>{row.getVisibleCells().map(cell =>
                    <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                )}</tr>)}</tbody>
            </table>
        </div>
        {paging && <nav aria-label={`${view.title} pages`} className="mt-2 flex items-center justify-between gap-2">
            <span>Page {table.getState().pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}</span>
            <div className="join">
                <button className="btn btn-sm join-item" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>Previous</button>
                <button className="btn btn-sm join-item" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>Next</button>
            </div>
        </nav>}
    </>;
}
