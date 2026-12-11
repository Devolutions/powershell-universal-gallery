import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    base: './',
    plugins: [tailwindcss()],
    build: { outDir: 'output/wwwroot', license: { fileName: 'third-party-licenses.txt' } },
});
