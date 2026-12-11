import * as React from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { renderContent } from '../render.jsx';
import { postEvent } from '../api.js';

function getQuery(theme, { query, up, down, between, only }) {
    if (query) {
        return query;
    }

    const breakpoints = theme.breakpoints;
    if (up) {
        return breakpoints.up(up);
    }

    if (down) {
        return breakpoints.down(down);
    }

    if (Array.isArray(between) && between.length === 2) {
        return breakpoints.between(between[0], between[1]);
    }

    if (only) {
        return breakpoints.only(only);
    }

    return 'all';
}

// Shows its content while a media query matches and the fallback otherwise.
export default function PsuMediaQuery({ query, up, down, between, only, fallback, node, children }) {
    const theme = useTheme();
    const matches = useMediaQuery(getQuery(theme, { query, up, down, between, only }), { noSsr: true });

    // The fallback arrives as raw content, so it is rendered here rather than resolved as a prop.
    const rawFallback = node?.props?.fallback;
    const onChange = node?.props?.onChange;
    const previous = React.useRef(matches);

    React.useEffect(() => {
        if (previous.current === matches) {
            return;
        }

        previous.current = matches;
        if (onChange?.$event) {
            postEvent(onChange.$event, matches);
        }
    }, [matches, onChange]);

    if (matches) {
        return children ?? null;
    }

    return (rawFallback !== undefined ? renderContent(rawFallback) : fallback) ?? null;
}
