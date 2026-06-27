import {defineConfig} from 'vite';
import {execSync} from 'child_process';
import fs from 'fs';
import path from 'path';

export default defineConfig(() => {
  return {
    root: './dist',
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {
        ignored: ['**/dist/**', '**/node_modules/**'],
      },
    },
    plugins: [
      {
        name: 'auto-rebuild-static-markdown',
        configureServer(server) {
          const projectsDir = path.resolve('projects');
          const obsidianProjectsDir = path.resolve('obsidian-vault', 'projects');
          const templatesDir = path.resolve('templates');
          
          let timeoutId: NodeJS.Timeout | null = null;
          const buildAndReload = () => {
            if (timeoutId) clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
              console.log('\n[Auto-Rebuilder] Change detected. Invoking build.js...');
              try {
                execSync('node build.js', { stdio: 'inherit' });
                console.log('[Auto-Rebuilder] Build successful. Sending full-reload signal.');
                server.ws.send({ type: 'full-reload' });
              } catch (err) {
                console.error('[Auto-Rebuilder] Rebuild failed:', err);
              }
            }, 150);
          };

          // Watch projects folder
          if (fs.existsSync(projectsDir)) {
            console.log(`[Auto-Rebuilder] Initiating file-system watch on: ${projectsDir}`);
            fs.watch(projectsDir, (eventType, filename) => {
              if (filename && (filename.endsWith('.md') || filename.endsWith('.json'))) {
                buildAndReload();
              }
            });
          }

          // Watch obsidian-vault projects folder
          if (fs.existsSync(obsidianProjectsDir)) {
            console.log(`[Auto-Rebuilder] Initiating file-system watch on: ${obsidianProjectsDir}`);
            fs.watch(obsidianProjectsDir, { recursive: true }, (eventType, filename) => {
              if (filename && filename.endsWith('.md')) {
                buildAndReload();
              }
            });
          }

          // Watch templates folder
          if (fs.existsSync(templatesDir)) {
            console.log(`[Auto-Rebuilder] Initiating file-system watch on: ${templatesDir}`);
            fs.watch(templatesDir, (eventType, filename) => {
              if (filename && filename.endsWith('.html')) {
                buildAndReload();
              }
            });
          }

          // Watch assets folder
          const assetsDir = path.resolve('assets');
          if (fs.existsSync(assetsDir)) {
            console.log(`[Auto-Rebuilder] Initiating file-system watch on: ${assetsDir}`);
            fs.watch(assetsDir, (eventType, filename) => {
              buildAndReload();
            });
          }

          // Watch images folder
          const imagesDir = path.resolve('images');
          if (fs.existsSync(imagesDir)) {
            console.log(`[Auto-Rebuilder] Initiating file-system watch on: ${imagesDir}`);
            fs.watch(imagesDir, (eventType, filename) => {
              buildAndReload();
            });
          }
        }
      }
    ]
  };
});
