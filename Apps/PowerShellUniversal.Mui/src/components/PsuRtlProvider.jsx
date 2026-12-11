import * as React from 'react';
import Box from '@mui/material/Box';
import { CacheProvider } from '@emotion/react';
import { ThemeProvider } from '@mui/material/styles';
import { rtlCache } from '../theme.jsx';

const toRtl = (outer) => ({ ...outer, direction: 'rtl' });

// Lays out the components inside it from right to left. The styles are flipped by the stylis RTL plugin.
export default function PsuRtlProvider({ id, ref, children }) {
    return (
        <CacheProvider value={rtlCache}>
            <ThemeProvider theme={toRtl}>
                <Box id={id} ref={ref} dir="rtl">
                    {children}
                </Box>
            </ThemeProvider>
        </CacheProvider>
    );
}
