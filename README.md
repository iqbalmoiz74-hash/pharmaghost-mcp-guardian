# PharmaGhost

Autonomous AI counterfeit medicine and cloned-batch hunter with a custom MCP server.

## Quick start

```bash
npm install
cp .env.example .env     # optional: add GEMINI_API_KEY
npm run dev              # UI http://localhost:5173, API http://localhost:3001
```

Requires Node 20+. Without a `GEMINI_API_KEY` (or if Gemini fails) the built-in fallback analyzer writes the briefing, so everything works offline.

## Demo flow

1. Click an attack in the Attack Simulator.
2. Watch the terminal: the backend calls `verify_batch_cryptography` and `detect_clone_anomalies` on the MCP server, then generates the briefing.
3. The header turns red and the rogue distributor pulses on the graph.
4. Press **Execute Global Recall & Quarantine**. This calls `quarantine_fake_batch`, restores the green status and adds 1 to Fake Batches Blocked.
5. Download the forensic JSON or Markdown report.

## Layout

- `frontend/` React + Vite + Tailwind UI
- `backend/` Express API (port 3001), telemetry store, Gemini briefing, MCP client
- `mcp-server/` the MCP server, `mcp-config.json`, README
- `.kiro/specs/pharmaghost/` requirements, design, tasks

## Production

`npm run build && npm start` serves the built UI from the API on port 3001.

## API

`GET /api/state` · `GET /api/events` (SSE) · `GET /api/health` · `POST /api/attack/{clone|spoilage|diversion}` · `POST /api/recall`

## License

See `LICENSE`.
