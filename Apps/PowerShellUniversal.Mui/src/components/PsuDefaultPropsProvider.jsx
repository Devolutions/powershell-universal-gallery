import * as React from 'react';
import DefaultPropsProvider from '@mui/material/DefaultPropsProvider';
import { useTheme } from '@mui/material/styles';
import { isPlainObject } from '../theme.jsx';

// The MUI provider replaces the defaults of the theme and of outer providers, so the merged value is kept here.
const MergedDefaultsContext = React.createContext(null);

function readDefaults(config) {
    if (!isPlainObject(config)) {
        return undefined;
    }

    if (config.defaultProps) {
        return config.defaultProps;
    }

    return config.styleOverrides || config.variants ? undefined : config;
}

export default function PsuDefaultPropsProvider({ value, children }) {
    const theme = useTheme();
    const parent = React.useContext(MergedDefaultsContext) ?? theme.components ?? {};

    const merged = React.useMemo(() => {
        const result = {};
        for (const [name, config] of Object.entries(parent)) {
            const defaults = readDefaults(config);
            if (defaults) {
                result[name] = { defaultProps: defaults };
            } else if (!isPlainObject(config)) {
                result[name] = config;
            }
        }

        for (const [name, config] of Object.entries(isPlainObject(value) ? value : {})) {
            const defaults = readDefaults(config);
            if (defaults) {
                result[name] = { defaultProps: { ...(result[name]?.defaultProps ?? {}), ...defaults } };
            }
        }

        return result;
    }, [parent, value]);

    return (
        <MergedDefaultsContext.Provider value={merged}>
            <DefaultPropsProvider value={merged}>{children}</DefaultPropsProvider>
        </MergedDefaultsContext.Provider>
    );
}
