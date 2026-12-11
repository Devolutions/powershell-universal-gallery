import { useEffect, useMemo } from 'react';
import { ThemeProvider, createTheme, useColorScheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import * as locales from '@mui/material/locale';
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { prefixer } from 'stylis';
import rtlPlugin from 'stylis-plugin-rtl';
import { storageKey } from './config.js';
import { createStore, useStore } from './store.js';
import { onMessage, parsePayload } from './hub.js';
import { reportError } from './api.js';
import { resolveRaw } from './render.jsx';

export { locales };

export function isPlainObject(value) {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
        return false;
    }

    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
}

// Merges plain objects key by key. Other values in the override, including arrays, replace the base value.
export function deepMerge(base, override) {
    if (override === undefined) {
        return base;
    }

    if (!isPlainObject(base) || !isPlainObject(override)) {
        return override;
    }

    const result = { ...base };
    for (const [key, value] of Object.entries(override)) {
        result[key] = deepMerge(base[key], value);
    }

    return result;
}

export const rtlCache = createCache({ key: 'muirtl', stylisPlugins: [prefixer, rtlPlugin] });

const settings = { locale: undefined, direction: 'ltr', defaultMode: 'system' };
let baseOptions = {};

// The theme options of the app as sent by the server, kept as JSON so that Get-MUITheme can return them.
export const themeOptions = createStore({});

// The color scheme state of the app, read by the getColorScheme and setColorScheme messages.
const colorSchemeRef = { current: null };

export function getThemeSettings() {
    return { ...settings };
}

function getSchemeNames(colorSchemes) {
    if (!isPlainObject(colorSchemes)) {
        return ['light', 'dark'];
    }

    const names = Object.entries(colorSchemes)
        .filter(([, value]) => value !== false)
        .map(([name]) => name);

    return names.length ? names : ['light'];
}

// Builds the app theme from the options of New-MUITheme. Color schemes set to false are left out.
export function buildTheme(options) {
    const { colorSchemes: schemeOptions, cssVariables, ...rest } = resolveRaw(isPlainObject(options) ? options : {});
    const names = getSchemeNames(schemeOptions);
    const colorSchemes = {};
    for (const name of names) {
        const value = isPlainObject(schemeOptions) ? schemeOptions[name] : undefined;
        colorSchemes[name] = isPlainObject(value) ? value : true;
    }

    const defaultColorScheme = names.includes('light') ? 'light' : names[0];
    const theme = createTheme(
        {
            ...rest,
            cssVariables: { colorSchemeSelector: 'class', ...(isPlainObject(cssVariables) ? cssVariables : {}) },
            colorSchemes,
            defaultColorScheme,
            direction: settings.direction,
        },
        locales[settings.locale] ?? {},
    );

    return { theme, schemes: names };
}

// Reads the theme and the color scheme, locale and direction settings of New-MUIApp.
export function initTheme(app) {
    let options = {};
    if (typeof app?.theme === 'string' && app.theme !== '') {
        try {
            options = JSON.parse(app.theme) ?? {};
        } catch (error) {
            reportError(new Error(`The theme of the app is not valid JSON: ${error.message}`));
        }
    } else if (isPlainObject(app?.theme)) {
        options = app.theme;
    }

    settings.locale = app?.locale || undefined;
    settings.direction = app?.rightToLeft ? 'rtl' : 'ltr';
    settings.defaultMode = ['light', 'dark', 'system'].includes(app?.defaultColorScheme) ? app.defaultColorScheme : 'system';
    document.dir = settings.direction;

    baseOptions = isPlainObject(options) ? options : {};
    themeOptions.set(baseOptions);
}

// Merges a theme over the current one. Schemes the current theme removed stay removed.
function mergeThemeOptions(current, override) {
    const merged = deepMerge(current, override);
    const currentSchemes = current?.colorSchemes;
    if (isPlainObject(currentSchemes) && isPlainObject(merged.colorSchemes)) {
        for (const [name, value] of Object.entries(currentSchemes)) {
            if (value === false) {
                merged.colorSchemes[name] = false;
            }
        }
    }

    return merged;
}

onMessage('setTheme', (payload) => {
    const data = parsePayload(payload);
    if (!isPlainObject(data) || !isPlainObject(data.theme)) {
        return;
    }

    themeOptions.set((current) => (data.merge ? mergeThemeOptions(current, data.theme) : data.theme));
});

onMessage('getTheme', () => JSON.stringify(themeOptions.get() ?? {}), { reply: true });

onMessage('resetTheme', () => themeOptions.set(baseOptions));

onMessage('setColorScheme', (payload) => {
    const mode = parsePayload(payload);
    if (['light', 'dark', 'system'].includes(mode)) {
        colorSchemeRef.current?.setMode(mode);
    }
});

onMessage('getColorScheme', () => {
    const state = colorSchemeRef.current;
    const colorScheme = state?.colorScheme ?? (state?.mode === 'system' ? state?.systemMode : state?.mode) ?? null;
    return JSON.stringify({ colorScheme, mode: state?.mode ?? null });
}, { reply: true });

function ColorSchemeBridge() {
    const state = useColorScheme();
    colorSchemeRef.current = state;
    useEffect(() => () => {
        if (colorSchemeRef.current === state) {
            colorSchemeRef.current = null;
        }
    }, [state]);

    return null;
}

export function AppThemeProvider({ children }) {
    const options = useStore(themeOptions);
    const { theme, schemes, error } = useMemo(() => {
        try {
            return buildTheme(options);
        } catch (themeError) {
            return { ...buildTheme({}), error: themeError };
        }
    }, [options]);

    useEffect(() => {
        if (error) {
            reportError(new Error(`The theme is not valid: ${error.message}`));
        }
    }, [error]);

    const defaultMode = schemes.length === 1 ? (theme.colorSchemes?.[schemes[0]]?.palette?.mode ?? schemes[0]) : settings.defaultMode;

    const content = (
        <ThemeProvider
            theme={theme}
            defaultMode={defaultMode}
            modeStorageKey={storageKey('mui-mode')}
            colorSchemeStorageKey={storageKey('mui-color-scheme')}
            disableTransitionOnChange
            noSsr
        >
            <CssBaseline enableColorScheme />
            <ColorSchemeBridge />
            {children}
        </ThemeProvider>
    );

    return settings.direction === 'rtl' ? <CacheProvider value={rtlCache}>{content}</CacheProvider> : content;
}
