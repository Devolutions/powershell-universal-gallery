import * as React from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { deepMerge, locales } from '../theme.jsx';

// Applies the translations of a MUI locale, such as deDE, to the components inside it.
export default function PsuLocaleProvider({ locale, children }) {
    const theme = React.useCallback(
        (outer) => ({ ...outer, components: deepMerge(outer.components ?? {}, locales[locale]?.components ?? {}) }),
        [locale],
    );

    if (!locales[locale]) {
        console.warn(`The MUI locale ${locale} does not exist.`);
        return children ?? null;
    }

    return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}
