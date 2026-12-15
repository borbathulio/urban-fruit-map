import { createServer } from 'node:http';
import { readFile, writeFile, rename } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { randomUUID } from 'node:crypto';
import { validateTree } from './src/trees.js';

const PORT = Number(process.env.PORT) || 3000;
const DB = new URL('./data/trees.json', import.meta.url).pathname;
const DIST = new URL('./dist/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };

// shortcut: whole list kept in one JSON file, fine for a neighborhood; move to SQLite/PostGIS past ~10k trees.
let trees = [];
try { trees = JSON.parse(await readFile(DB, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; }

async function save() {
  await writeFile(DB + '.tmp', JSON.stringify(trees, null, 2));
  await rename(DB + '.tmp', DB); // atomic: a crash mid-write never corrupts the file
}

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));
}

async function readBody(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 10_000) throw new Error('Request too large.');
  }
  return JSON.parse(body);
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/trees') {
    if (req.method === 'GET') return send(res, 200, trees);
    if (req.method === 'POST') {
      try {
        const tree = { id: randomUUID(), ...validateTree(await readBody(req)), createdAt: new Date().toISOString() };
        trees.push(tree);
        await save();
        return send(res, 201, tree);
      } catch (e) {
        return send(res, 400, { error: e instanceof SyntaxError ? 'Invalid JSON.' : e.message });
      }
    }
    return send(res, 405, { error: 'Method not allowed.' });
  }
  // Static files from dist/; normalize + prefix check blocks ../ traversal.
  const file = normalize(join(DIST, url.pathname === '/' ? 'index.html' : url.pathname));
  if (!file.startsWith(DIST)) return send(res, 403, { error: 'Forbidden.' });
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(data);
  } catch {
    send(res, 404, { error: 'Not found.' });
  }
}).listen(PORT, () => console.log(`🌳 http://localhost:${PORT}`));
