# Design

- **Frontend**: React + Vite + Tailwind + Lucide. One SSE connection (`/api/events`) delivers `init`, `state`, `log`, `scan`, `counter` events. The SVG graph animates scan pulses with SMIL.
- **Backend** (`backend/`, port 3001): Express. `store.js` owns telemetry, scenario injection and the investigation pipeline. `mcpClient.js` spawns the MCP server over stdio and calls tools; it falls back to in-process calls of the same logic.
- **MCP server** (`mcp-server/`): `@modelcontextprotocol/sdk` stdio server. Detection logic lives in `logic.js` (no dependencies).
- **Briefing**: Gemini REST call with JSON output and a 10 s timeout. Any failure falls back to a deterministic analyzer.

## Pipeline
inject -> stream scans -> `verify_batch_cryptography` -> `detect_clone_anomalies` -> status COMPROMISED -> briefing -> operator recall -> `quarantine_fake_batch` -> status VERIFIED.

## API
`GET /api/state`, `GET /api/events`, `GET /api/health`, `POST /api/attack/{clone|spoilage|diversion}`, `POST /api/recall`.
