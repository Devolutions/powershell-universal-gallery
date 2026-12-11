import test from 'node:test';
import assert from 'node:assert/strict';
import { chartData, checkFields, choices, filterRows, loadRows, summarize } from '../src/data.js';

test('filter keys distinguish missing, empty, numeric, and text values; search intersects selectors', () => {
    const rows = [{ a: '', b: 'One' }, { a: 2, b: 'Two' }, { a: '2', b: 'Other' }, { b: 'None' }];
    assert.equal(choices(rows, 'a').length, 4);
    assert.deepEqual(filterRows(rows, new Map([['a', '"2"']]), 'OTHER'), [rows[2]]);
    assert.deepEqual(filterRows(rows, new Map([['a', 'null']]), ''), [rows[3]]);
    assert.deepEqual(filterRows(rows, new Map([['a', '2']]), 'other'), []);
});

test('grouped multi-series and metrics ignore non-measures without turning missing into zero', () => {
    const rows = [{ X: 'West', 'A.B': '8', C: 0 }, { X: 'West', 'A.B': 2, C: null }, { X: 'East', C: false }];
    assert.deepEqual(chartData(rows, { x: 'X', y: ['A.B', 'C'], aggregate: 'average' }), [
        { x: 'West', v0: 5, v1: 0 }, { x: 'East', v0: null, v1: null },
    ]);
    assert.deepEqual(chartData(rows, { x: 'X', y: [], aggregate: 'count' }), [{ x: 'West', v0: 2 }, { x: 'East', v0: 1 }]);
    assert.equal(summarize(rows, 'max', 'A.B'), 8);
    assert.equal(summarize([], 'sum', 'A.B'), null);
    assert.throws(() => checkFields(rows, { filters: ['x'], views: [] }), /Fields not found.*x/);
});

test('a failed or stalled continuation cannot masquerade as a complete dashboard', async () => {
    for (const bad of [
        { offset: 1, total: 2, rowsJson: '[]' },
        { offset: 0, total: 2, rowsJson: '[{}]' },
        { offset: 1, total: 3, rowsJson: '[{}]' },
        { type: 'error', errorRecords: [{ message: 'source offline' }] },
    ]) {
        await assert.rejects(loadRows(async offset => offset ? bad : [{ offset: 0, total: 2, rowsJson: '[{}]' }]),
            /incomplete|Invalid dashboard data page|source offline/);
    }
});
