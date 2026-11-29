// MCP client: spawns the PharmaGhost MCP server over stdio and calls its tools.
// Falls back to in-process calls of the same logic if the server cannot start.
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as logic from 'pharmaghost-mcp-server/logic';

const SERVER_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../mcp-server/src/server.js');

const LOCAL = {
  verify_batch_cryptography: logic.verifyBatchCryptography,
  detect_clone_anomalies: logic.detectCloneAnomalies,
  quarantine_fake_batch: logic.quarantineFakeBatch,
};

export function createMcp() {
  let client = null;
  let rpcId = 0;
  const info = { connected: false, mode: 'connecting', tools: [] };

  async function connect() {
    try {
      const { Client } = await import('@modelcontextprotocol/sdk/client/index.js');
      const { StdioClientTransport } = await import('@modelcontextprotocol/sdk/client/stdio.js');
      const transport = new StdioClientTransport({
        command: process.execPath,
        args: [SERVER_PATH],
        env: { ...process.env },
        stderr: 'ignore',
      });
      const c = new Client({ name: 'pharmaghost-backend', version: '1.0.0' });
      transport.onclose = () => {
        client = null;
        info.connected = true;
        info.mode = 'in-process';
      };
      await c.connect(transport);
      const { tools } = await c.listTools();
      client = c;
      info.tools = tools.map((t) => t.name);
      info.connected = true;
      info.mode = 'stdio';
    } catch (err) {
      console.warn('[mcp] stdio server unavailable, using in-process tools:', err.message);
      client = null;
      info.tools = Object.keys(LOCAL);
      info.connected = true;
      info.mode = 'in-process';
    }
  }

  /** Call a tool. `onRpc` receives display-ready request/response lines. */
  async function call(name, args, summarize, onRpc = () => {}) {
    const id = ++rpcId;
    onRpc('rpc-req', JSON.stringify({ jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: summarize(args) } }));
    const started = Date.now();
    let result;
    if (client) {
      try {
        const res = await client.callTool({ name, arguments: args });
        if (res.isError) throw new Error(res.content?.[0]?.text || 'tool error');
        result = res.structuredContent ?? JSON.parse(res.content[0].text);
      } catch (err) {
        onRpc('warn', `MCP transport error (${err.message}); retrying in-process`);
        result = LOCAL[name](args);
      }
    } else {
      result = LOCAL[name](args);
    }
    onRpc('rpc-res', JSON.stringify({ jsonrpc: '2.0', id, result: summarize(result), _ms: Date.now() - started }));
    return result;
  }

  async function close() {
    try { await client?.close(); } catch { /* ignore */ }
  }

  return { connect, call, close, info };
}
