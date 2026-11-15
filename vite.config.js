import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

import { appMetadataPlugin, getAppMetadata } from './scripts/app-metadata.js';
import { precachePlugin } from './scripts/vite-precache.js';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const metadata = getAppMetadata({ pkg });

export default defineConfig({
    plugins: [react(), tailwindcss(), appMetadataPlugin(metadata), precachePlugin()],
    define: {
        __APP_VERSION__: JSON.stringify(metadata.version),
        __APP_COMMIT__: JSON.stringify(metadata.commit),
        __APP_BUILT_AT__: JSON.stringify(metadata.builtAt),
    },
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
});
