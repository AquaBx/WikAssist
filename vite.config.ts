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
        grant: ["window.onurlchange"],
        downloadURL: "https://github.com/AquaBx/WikAssist/releases/latest/download/wikassist.user.js",
        updateURL: "https://github.com/AquaBx/WikAssist/releases/latest/download/wikassist.user.js",
        icon: 'https://vitejs.dev/logo.svg',
        namespace: 'npm/vite-plugin-monkey',
        match: ['*://*.wiki-go.com/*'],
      },
    }),
  ],
});