import React, { useMemo } from 'react';
import {
    Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart, Pie, PieChart,
    ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis,
} from 'recharts';
import { chartData } from './data.js';

const palette = ['#3366a3', '#cc6b27', '#328674', '#9460a6', '#b4475f', '#83802b'];
const cartesian = { bar: [BarChart, Bar], line: [LineChart, Line], area: [AreaChart, Area] };
const tipStyle = { background: 'var(--color-base-100)', color: 'var(--color-base-content)', borderColor: 'var(--color-base-300)' };

export default function Chart({ view, rows }) {
    const data = useMemo(() => chartData(rows, view), [rows, view]);
    const { chartType, x, y, aggregate, options } = view;
    const series = aggregate === 'count' ? ['Count'] : y;
    const colors = options.colors.length ? options.colors : palette;
    const color = i => colors[i % colors.length];
    const legend = options.legend && <Legend />;
    const tooltip = <Tooltip contentStyle={tipStyle} />;
    const grid = <CartesianGrid stroke="currentColor" opacity={0.12} strokeDasharray="3 3" />;
    let plot;
    if (!data.some(d => d.x != null && series.some((_, i) => d[`v${i}`] != null))) {
        return <p>No numeric data to plot.</p>;
    }
    if (chartType === 'pie' || chartType === 'donut') {
        if (data.some(d => d.v0 < 0) || !data.some(d => d.v0 > 0)) return <p>Pie charts need non-negative values and a positive total.</p>;
        plot = <PieChart>
            <Pie data={data.map((d, i) => ({ ...d, fill: color(i) }))} dataKey="v0" nameKey="x"
                innerRadius={chartType === 'donut' ? '45%' : 0} outerRadius="75%" isAnimationActive={false} />
            {tooltip}{legend}
        </PieChart>;
    } else if (chartType === 'scatter') {
        plot = <ScatterChart>
            {grid}<XAxis dataKey="x" type="number" name={x} domain={['auto', 'auto']} />
            <YAxis dataKey="v0" type="number" name={series[0]} domain={['auto', 'auto']} />
            <Scatter name={series[0]} data={data.filter(d => d.x !== null && d.v0 !== null)} fill={color(0)} isAnimationActive={false} />
            {tooltip}{legend}
        </ScatterChart>;
    } else {
        const [Plot, Mark] = cartesian[chartType];
        plot = <Plot data={data}>
            {grid}<XAxis dataKey="x" minTickGap={18} /><YAxis width="auto" />
            {series.map((field, i) => <Mark key={i} name={field} dataKey={`v${i}`} stroke={color(i)} fill={color(i)}
                stackId={options.stacked ? 'total' : undefined} dot={chartType === 'line' && data.length === 1}
                isAnimationActive={false} />)}
            {tooltip}{legend}
        </Plot>;
    }
    return <div className="h-72 w-full min-w-0" role="group" aria-label={view.title}>
        <ResponsiveContainer width="100%" height="100%">{plot}</ResponsiveContainer>
    </div>;
}
