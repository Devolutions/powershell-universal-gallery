import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

const root = path.dirname(fileURLToPath(import.meta.url));
const iconsDirectory = path.join(root, 'node_modules', '@mui', 'icons-material');
const iconVariants = ['TwoTone', 'Outlined', 'Rounded', 'Sharp'];

const ICONS_ID = 'virtual:mui-icons';
const ICON_NAMES_ID = 'virtual:mui-icon-names';
const CHUNK_PREFIX = 'virtual:mui-icons-chunk/';

function getIconGroup(name) {
    const variant = iconVariants.find((suffix) => name.endsWith(suffix)) ?? 'Filled';
    return `${variant}/${name[0].toUpperCase()}`;
}

function readIconNames() {
    return fs.readdirSync(iconsDirectory)
        .filter((file) => /^[A-Z][A-Za-z0-9]*\.mjs$/.test(file))
        .map((file) => file.slice(0, -4))
        .sort();
}

// Icons are grouped by variant and initial so that an icon only downloads its small group, not all 10,000+ icons.
function muiIcons() {
    let groups;

    const getGroups = () => {
        if (!groups) {
            groups = new Map();
            for (const name of readIconNames()) {
                const group = getIconGroup(name);
                if (!groups.has(group)) {
                    groups.set(group, []);
                }
                groups.get(group).push(name);
            }
        }

        return groups;
    };

    return {
        name: 'psu-mui-icons',
        resolveId(id) {
            if (id === ICONS_ID || id === ICON_NAMES_ID || id.startsWith(CHUNK_PREFIX)) {
                return `\0${id}`;
            }

            return null;
        },
        load(id) {
            if (!id.startsWith('\0virtual:mui-icon')) {
                return null;
            }

            const virtualId = id.slice(1);
            if (virtualId === ICON_NAMES_ID) {
                return `export default ${JSON.stringify(readIconNames())};`;
            }

            if (virtualId === ICONS_ID) {
                const loaders = [...getGroups().keys()]
                    .map((group) => `  ${JSON.stringify(group)}: () => import(${JSON.stringify(CHUNK_PREFIX + group)})`)
                    .join(',\n');

                return `const variants = ${JSON.stringify(iconVariants)};
const loaders = {
${loaders}
};
export function getIconGroup(name) {
  const variant = variants.find((suffix) => name.endsWith(suffix)) ?? 'Filled';
  return variant + '/' + name[0].toUpperCase();
}
export async function loadIcon(name) {
  if (!name) return undefined;
  const loader = loaders[getIconGroup(name)];
  if (!loader) return undefined;
  const group = await loader();
  return group[name];
}`;
            }

            const group = virtualId.slice(CHUNK_PREFIX.length);
            const names = getGroups().get(group) ?? [];
            return names
                .map((name) => `export { default as ${name} } from '@mui/icons-material/${name}';`)
                .join('\n');
        },
    };
}

export default defineConfig(({ mode }) => ({
    base: './',
    publicDir: 'static',
    plugins: [react(), muiIcons()],
    build: {
        outDir: 'output/wwwroot',
        emptyOutDir: true,
        sourcemap: mode !== 'production',
        chunkSizeWarningLimit: 4096,
        target: 'es2022',
    },
    server: {
        port: 3000,
        proxy: {
            '/api': {
                target: 'http://localhost:5000',
                changeOrigin: true,
                ws: true,
            },
            '/dashboardhub': {
                target: 'http://localhost:5000',
                changeOrigin: true,
                ws: true,
            },
        },
    },
}));
