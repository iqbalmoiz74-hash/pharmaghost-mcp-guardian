# PharmaGhost MCP Server

Stdio MCP server built with `@modelcontextprotocol/sdk`. It is stateless: callers pass scan data in, and results come back as JSON (`structuredContent` plus a text copy).

## Tools

| Tool | Input | Output |
| --- | --- | --- |
| `verify_batch_cryptography` | `batchId`, `scans[]` | `verdict` (`AUTHENTIC` / `FORGED_SIGNATURES`), valid/invalid counts, forged serials |
| `detect_clone_anomalies` | `scans[]`, optional `authorizedRoutes`, `minTempC`, `maxTempC` | `findings[]` of type `CLONED_QR`, `COLD_CHAIN_BREACH`, `ROGUE_DIVERSION` |
| `quarantine_fake_batch` | `batchId`, `reason`, optional `incidentId` | quarantine receipt with `quarantineId` and actions |

A scan is `{ batchId, serial, signature, city, nodeId, distributorId, ts, tempC? }`. Signatures are `HMAC-SHA256(secret, "batchId:serial")` truncated to 32 hex chars. Set `PHARMAGHOST_SECRET` identically for the server and the backend (the default is a demo value).

Detection rules: a serial seen in 2+ cities within 30 minutes is a clone; 2+ scans outside 2-8 C is a cold-chain breach; scans via a distributor outside the batch's authorized route is diversion.

## Run

```bash
npm install            # from the repo root
npm run mcp            # starts the server on stdio
```

## Use from an MCP client (Kiro, Claude Desktop, etc.)

`mcp-config.json` is ready to copy into your client's MCP settings. Its `args` path is relative to the repo root, so use an absolute path if your client starts from another directory.

Inspect it interactively: `npx @modelcontextprotocol/inspector node mcp-server/src/server.js`.
