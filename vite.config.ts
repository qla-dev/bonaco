import { cpSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { HERO_MEDIA } from './data/heroMedia';

function copyPublicAssets(): Plugin {
  const heroVideos = new Set(Object.values(HERO_MEDIA).flatMap(({ mp4, webm }) => [mp4, webm]));
  heroVideos.add(HERO_MEDIA.mobile.compactMp4);
  let publicDir: string;
  return {
    name: 'bonaco-public-assets',
    apply: 'build',
    configResolved(config) {
      publicDir = config.publicDir;
    },
    writeBundle({ dir }) {
      if (!publicDir || !dir) return;

      cpSync(publicDir, resolve(dir), {
        recursive: true,
        filter(source) {
          const urlPath = `/${relative(publicDir, source).replaceAll('\\', '/')}`;
          return !urlPath.startsWith('/video/bonaco-craft-') || heroVideos.has(urlPath);
        },
      });
    },
  };
}

export default defineConfig({
  server: { port: 3000, host: '0.0.0.0' },
  plugins: [react(), copyPublicAssets()],
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
  build: {
    copyPublicDir: false,
    rollupOptions: {
      output: {
        // three.js ide u poseban chunk i učitava se tek kad se Bonexis office pojavi na ekranu
        manualChunks: { three: ['three'] },
      },
    },
  },
});
