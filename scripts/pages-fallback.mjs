import { copyFile } from 'node:fs/promises';

// GitHub Pages has no SPA rewrite. Serve the same app for direct subroute links.
await copyFile(new URL('../build/index.html', import.meta.url), new URL('../build/404.html', import.meta.url));
