#!/usr/bin/env node
// PharmaGhost MCP server (stdio). Exposes three tools over JSON-RPC.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { verifyBatchCryptography, detectCloneAnomalies, quarantineFakeBatch } from './logic.js';

const scan = z.object({
  batchId: z.string(),
  serial: z.string(),
  signature: z.string().optional().default(''),
  city: z.string(),
  nodeId: z.string(),
  distributorId: z.string(),
  ts: z.string().describe('ISO-8601 timestamp'),
  tempC: z.number().optional(),
});

const server = new McpServer({ name: 'pharmaghost-mcp', version: '1.0.0' });

const reply = (result) => ({
  content: [{ type: 'text', text: JSON.stringify(result) }],
  structuredContent: result,
});

server.registerTool(
  'verify_batch_cryptography',
  {
    title: 'Verify batch cryptography',
    description: 'Verify the HMAC-SHA256 signature of every scanned serial in a batch.',
    inputSchema: { batchId: z.string(), scans: z.array(scan).min(1).max(1000) },
  },
  async (args) => reply(verifyBatchCryptography(args)),
);

server.registerTool(
  'detect_clone_anomalies',
  {
    title: 'Detect clone anomalies',
    description:
      'Detect cloned QR serials across cities, cold-chain breaches and diversion outside authorized routes.',
    inputSchema: {
      scans: z.array(scan).min(1).max(5000),
      authorizedRoutes: z.record(z.array(z.string())).optional(),
      minTempC: z.number().optional(),
      maxTempC: z.number().optional(),
    },
  },
  async (args) => reply(detectCloneAnomalies(args)),
);

server.registerTool(
  'quarantine_fake_batch',
  {
    title: 'Quarantine fake batch',
    description: 'Quarantine a compromised batch, revoke its serials and queue recall notices.',
    inputSchema: { batchId: z.string(), reason: z.string(), incidentId: z.string().optional() },
  },
  async (args) => reply(quarantineFakeBatch(args)),
);

await server.connect(new StdioServerTransport());
console.error('[pharmaghost-mcp] ready on stdio (3 tools)');
