import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import monkey from 'vite-plugin-monkey';
import tailwindcss from '@tailwindcss/vite'
import pkg from './package.json' with { type: 'json' }

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    "process.env.NAME": `"${pkg.name}"`,
    "process.env.VERSION": `"${pkg.version}"`,
  },
  plugins: [
    svelte(),
    tailwindcss(),
    monkey({
      entry: 'src/main.ts',
      userscript: {
        icon: 'https://vitejs.dev/logo.svg',
        namespace: 'npm/vite-plugin-monkey',
        match: ['*://*.wiki-go.com/*'],
      },
    }),
  ],
});
