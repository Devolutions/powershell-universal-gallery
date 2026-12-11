import * as React from 'react';
import TextField from '@mui/material/TextField';

const inputTypes = { date: 'date', time: 'time', datetime: 'datetime-local', month: 'month', week: 'week' };

// A native date input inside a TextField, so that picking dates needs no licensed component.
export default function PsuDatePicker({ type, value, onChange, step, min, max, readOnly, node, children, ref, slotProps, ...props }) {
    const handleChange = (event) => {
        const next = event.target.value;
        node.setValue(next);
        onChange?.(next);
    };

    return (
        <TextField
            ref={ref}
            {...props}
            type={inputTypes[type] ?? 'date'}
            value={value ?? ''}
            onChange={handleChange}
            slotProps={{
                ...slotProps,
                inputLabel: { shrink: true, ...slotProps?.inputLabel },
                htmlInput: { min, max, step, readOnly, ...slotProps?.htmlInput },
            }}
        />
    );
}
