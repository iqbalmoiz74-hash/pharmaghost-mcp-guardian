import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { createMcp } from './mcpClient.js';
import { createStore } from './store.js';
import { generateBriefing } from './briefing.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
dotenv.config({ path: path.join(root, '.env') });

const PORT = Number(process.env.PORT) || 3001;
const mcp = createMcp();
await mcp.connect();

const store = createStore({
  mcp,
  briefer: generateBriefing,
  getConfig: () => ({ apiKey: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || 'gemini-2.5-flash' }),
});

const app = express();
app.use(cors());
app.use(express.json({ limit: '10kb' }));

const wrap = (fn) => async (req, res) => {
  try {
    res.json(await fn(req));
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

app.get('/api/health', (_req, res) => res.json({ ok: true, mcp: mcp.info, gemini: !!process.env.GEMINI_API_KEY }));
app.get('/api/state', (_req, res) => res.json(store.snapshot()));

app.post('/api/attack/:type', wrap((req) => {
  const map = { clone: 'clone', spoilage: 'spoilage', diversion: 'diversion' };
  const type = map[req.params.type];
  if (!type) throw Object.assign(new Error('Unknown attack type'), { status: 400 });
  return { incident: store.inject(type) };
}));

app.post('/api/recall', wrap(async () => ({ incident: await store.recall() })));

// Server-sent events: init snapshot, then state / log / scan updates.
app.get('/api/events', (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  res.flushHeaders();
  const send = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`);
  send('init', { state: store.snapshot(), logs: store.logs(), history: store.history() });
  const unsub = store.subscribe(({ type, data }) => send(type, data));
  const ping = setInterval(() => res.write(': ping\n\n'), 15000);
  req.on('close', () => { clearInterval(ping); unsub(); });
});

// Serve the built frontend when present (npm run build && npm start).
const dist = path.join(root, 'frontend/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

setInterval(() => store.tick(), 3000);
store.log('info', `PharmaGhost online. MCP ${mcp.info.mode}, tools: ${mcp.info.tools.join(', ')}`);

const server = app.listen(PORT, () => console.log(`[pharmaghost] API on http://localhost:${PORT}`));
const shutdown = async () => { await mcp.close(); server.close(); process.exit(0); };
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
