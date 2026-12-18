import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openGarden } from './garden.mjs';
import { zipNotes, markdown, parseMarkdown } from './export.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const dataDir = process.env.GARDEN_DATA_DIR || resolve(root, 'data');
await mkdir(dataDir, { recursive: true });
const garden = openGarden(resolve(dataDir, 'garden.sqlite'));
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };
const json = (res, status, data) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(data)); };
async function body(req) {
  let text = '';
  for await (const chunk of req) { text += chunk; if (text.length > 20_000_000) throw new Error('Слишком большой запрос'); }
  return text ? JSON.parse(text) : {};
}
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost'), path = url.pathname, method = req.method;
    if (path === '/api/state' && method === 'GET') return json(res, 200, garden.state());
    if (path === '/api/notes' && method === 'POST') {
      const id = garden.save(await body(req)); return json(res, 200, { id, ...garden.detail(id) });
    }
    const note = path.match(/^\/api\/notes\/([\w-]+)$/);
    if (note && method === 'PUT') {
      const id = garden.save(await body(req), note[1]); return json(res, 200, { id, ...garden.detail(id) });
    }
    if (note && method === 'DELETE') { garden.remove(note[1]); return json(res, 200, { ok: true }); }
    if (path === '/api/daily' && method === 'POST') return json(res, 200, { id: garden.daily((await body(req)).date) });
    if (path === '/api/collections' && method === 'POST') return json(res, 200, { id: garden.saveCollection(await body(req)) });
    const collection = path.match(/^\/api\/collections\/([\w-]+)$/);
    if (collection && method === 'PUT') return json(res, 200, { id: garden.saveCollection(await body(req), collection[1]) });
    if (collection && method === 'DELETE') { garden.removeCollection(collection[1]); return json(res, 200, { ok: true }); }
    if (path === '/api/export' && method === 'GET') {
      const state = garden.state();
      const zip = zipNotes(state.notes, state.collections);
      res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Disposition': 'attachment; filename="digital-garden.zip"' }); return res.end(zip);
    }
    const md = path.match(/^\/api\/markdown\/([\w-]+)$/);
    if (md && method === 'GET') {
      const state = garden.state();
      const n = state.notes.find(n => n.id === md[1]);
      if (!n) return json(res, 404, { error: 'Заметка не найдена' });
      res.writeHead(200, { 'Content-Type': 'text/markdown; charset=utf-8' }); return res.end(markdown(n, state.collections));
    }
    if (path === '/api/import' && method === 'POST') {
      const files = (await body(req)).files;
      if (!Array.isArray(files)) throw new Error('Выберите Markdown-файлы');
      let imported = 0; const skipped = [];
      for (const file of files) {
        try {
          const note = parseMarkdown(file.name, file.content);
          const existing = garden.state().collections;
          note.collection_ids = (Array.isArray(note.collections) ? note.collections : []).map(c => {
            const match = existing.find(e => e.title.toLocaleLowerCase('ru') === String(c.title).toLocaleLowerCase('ru'));
            if (match) return match.id;
            const id = garden.saveCollection(c); existing.push({...c,id}); return id;
          });
          garden.save(note); imported++;
        }
        catch (e) { skipped.push(`${file.name}: ${e.message}`); }
      }
      return json(res, 200, { imported, skipped });
    }
    if (path === '/api/backup' && method === 'POST') {
      const name = `garden-${new Date().toISOString().replace(/[:.]/g, '-')}.sqlite`;
      garden.db.exec(`VACUUM INTO '${resolve(dataDir, name).replace(/'/g, "''")}'`);
      return json(res, 200, { name });
    }
    if (path.startsWith('/api/')) return json(res, 404, { error: 'Не найдено' });
    const files = { '/': 'index.html', '/app.js': 'app.js', '/style.css': 'style.css', '/botanical.svg': 'botanical.svg' };
    const file = files[path];
    if (!file || method !== 'GET') { res.writeHead(404); return res.end('Not found'); }
    const content = await readFile(resolve(root, 'public', file));
    res.writeHead(200, { 'Content-Type': mime[extname(file)] }); res.end(content);
  } catch (error) { json(res, 400, { error: error.message }); }
});
const port = Number(process.env.PORT || 3000);
server.listen(port, '127.0.0.1', () => console.log(`Цифровой сад · http://localhost:${port}`));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => { garden.close(); process.exit(0); }));
