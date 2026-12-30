// Sources: docs/03_DESIGN.md#DEC-001
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Recursively copy a directory into the build output, skipping *.zip archives.
 */
function copyDirectoryFiltered(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });

  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);

    if (entry.isDirectory()) {
      copyDirectoryFiltered(srcPath, destPath);
    } else if (entry.isFile() && !entry.name.toLowerCase().endsWith('.zip')) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * Preserve relative paths (`images/...`, `video/...`) in `dist/` while excluding heavy `.zip` files.
 */
function copyStaticMediaPlugin() {
  return {
    name: 'copy-static-media',
    apply: 'build',
    closeBundle() {
      const outDir = path.resolve(__dirname, 'dist');
      for (const folder of ['images', 'video']) {
        copyDirectoryFiltered(
          path.resolve(__dirname, folder),
          path.join(outDir, folder)
        );
      }
      const robotsSrc = path.resolve(__dirname, 'robots.txt');
      if (fs.existsSync(robotsSrc)) {
        fs.copyFileSync(robotsSrc, path.join(outDir, 'robots.txt'));
      }
    }
  };
}

export default defineConfig({
  base: './',
  server: {
    port: 3001
  },
  preview: {
    port: 3001
  },
  plugins: [tailwindcss(), copyStaticMediaPlugin()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        admin: path.resolve(__dirname, 'admin.html'),
        teacher: path.resolve(__dirname, 'teacher.html'),
        news: path.resolve(__dirname, 'news.html')
      }
    }
  }
});
