import * as React from 'react';
import SvgIcon from '@mui/material/SvgIcon';
import { loadIcon } from 'virtual:mui-icons';

const cache = new Map();

function getIconName(icon, variant) {
    if (!icon) {
        return null;
    }

    const name = String(icon);
    const suffix = variant && variant !== 'Filled' && !name.endsWith(variant) ? variant : '';
    return `${name[0].toUpperCase()}${name.slice(1)}${suffix}`;
}

// Icons load on demand, so an app only downloads the small groups of icons it shows.
export default function PsuIcon({ icon, variant, node, children, ref, ...props }) {
    const name = getIconName(icon, variant);
    const [loaded, setLoaded] = React.useState(() => (name ? cache.get(name) : undefined));

    React.useEffect(() => {
        if (!name) {
            setLoaded(undefined);
            return undefined;
        }

        if (cache.has(name)) {
            const cached = cache.get(name);
            setLoaded(() => cached);
            return undefined;
        }

        let active = true;
        loadIcon(name)
            .then((component) => {
                cache.set(name, component ?? null);
                if (!component) {
                    console.warn(`The icon '${name}' does not exist.`);
                }
                if (active) {
                    setLoaded(() => component ?? null);
                }
            })
            .catch((error) => {
                console.error(error);
                if (active) {
                    setLoaded(null);
                }
            });

        return () => {
            active = false;
        };
    }, [name]);

    const Icon = loaded;
    if (Icon) {
        return <Icon ref={ref} {...props} />;
    }

    return <SvgIcon ref={ref} {...props} />;
}
