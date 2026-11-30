import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

interface StudyPayload {
  slug: string;
  name?: string;
  titleZh?: string;
  tags?: string[];
  description?: string;
  html: string;
  css: string;
}

function studyWriterPlugin(): Plugin {
  const rootDir = import.meta.dirname;
  const studiesRoot = resolve(rootDir, 'src/studies');
  const componentsRoot = resolve(rootDir, 'src/components');

  return {
    name: 'nimm0ny-study-writer',
    configureServer(server) {
      server.middlewares.use('/__api/studies', (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }
        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => chunks.push(chunk));
        req.on('end', async () => {
          try {
            const payload = JSON.parse(Buffer.concat(chunks).toString('utf8')) as StudyPayload;
            if (!/^[a-z0-9][a-z0-9-]{1,48}$/.test(payload.slug)) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Invalid slug' }));
              return;
            }
            const targetDir = resolve(studiesRoot, payload.slug);
            let issue = '01';
            try {
              const existing = JSON.parse(
                await readFile(resolve(targetDir, 'study.meta.json'), 'utf8'),
              ) as { issue?: string };
              if (existing.issue) issue = existing.issue;
            } catch {
              const compEntries = await readdir(componentsRoot).catch(() => []);
              const studyEntries = await readdir(studiesRoot).catch(() => []);
              const nextNum = compEntries.length + studyEntries.length + 1;
              issue = String(nextNum).padStart(2, '0');
            }
            await mkdir(targetDir, { recursive: true });
            const meta = {
              issue,
              slug: payload.slug,
              name: payload.name || payload.slug,
              titleZh: payload.titleZh || payload.name || payload.slug,
              category: 'studies',
              tags: payload.tags?.length ? payload.tags : ['pure-css', 'live-study'],
              description: payload.description || '纯 HTML + CSS 实时微交互实验碎片。',
            };
            await Promise.all([
              writeFile(resolve(targetDir, 'study.meta.json'), `${JSON.stringify(meta, null, 2)}\n`),
              writeFile(resolve(targetDir, 'study.html'), payload.html),
              writeFile(resolve(targetDir, 'study.css'), payload.css),
            ]);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, slug: payload.slug, issue }));
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: String(err) }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), studyWriterPlugin()],
  resolve: {
    alias: {
      '@nimm0ny/css': resolve(import.meta.dirname, 'src/index.ts'),
    },
  },
  build: {
    outDir: 'dist-gallery',
  },
});
