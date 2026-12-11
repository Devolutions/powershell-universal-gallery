import * as React from 'react';
import Box from '@mui/material/Box';
import { ThemeProvider, createTheme, useColorScheme, useTheme } from '@mui/material/styles';
import { useStore } from '../store.js';
import { deepMerge, getThemeSettings, isPlainObject, locales, themeOptions } from '../theme.jsx';
import { resolveRaw } from '../render.jsx';

function schemePalette(colorSchemes, mode) {
    const scheme = isPlainObject(colorSchemes) ? colorSchemes[mode] : undefined;
    return isPlainObject(scheme) ? scheme.palette : undefined;
}

// Applies a theme to part of a page. The theme is merged over the app theme for the color scheme in use.
export default function PsuThemeProvider({ id, ref, theme, colorScheme, children }) {
    const base = useStore(themeOptions);
    const outer = useTheme();
    const { colorScheme: activeScheme } = useColorScheme();
    const mode = colorScheme || activeScheme || outer.palette?.mode || 'light';

    const nested = React.useMemo(() => {
        const { colorSchemes: baseSchemes, cssVariables: baseVariables, palette: basePalette, ...baseRest } = resolveRaw(isPlainObject(base) ? base : {});
        const { colorSchemes: ownSchemes, cssVariables: ownVariables, palette: ownPalette, ...ownRest } = isPlainObject(theme) ? theme : {};

        const palette = [schemePalette(baseSchemes, mode), basePalette, schemePalette(ownSchemes, mode), ownPalette, { mode }]
            .reduce((result, item) => deepMerge(result, item ?? undefined), {});

        try {
            return createTheme({ ...deepMerge(baseRest, ownRest), palette, direction: outer.direction }, locales[getThemeSettings().locale] ?? {});
        } catch (error) {
            console.error('The theme of the theme provider is not valid.', error);
            return createTheme({ palette: { mode }, direction: outer.direction });
        }
    }, [base, theme, mode, outer.direction]);

    return (
        <ThemeProvider theme={nested}>
            <Box id={id} ref={ref} sx={{ color: 'text.primary', display: 'contents' }}>
                {children}
            </Box>
        </ThemeProvider>
    );
}
