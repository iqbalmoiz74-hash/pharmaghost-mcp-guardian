// Live telemetry state, anomaly injection and the autonomous investigation pipeline.
import { randomBytes, randomUUID } from 'node:crypto';
import { sign } from 'pharmaghost-mcp-server/logic';
import { NODES, EDGES, PATHS, byId } from './topology.js';

const hex = (n) => randomBytes(n).toString('hex').toUpperCase();
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PRODUCTS = { AMX: 'Amoxicillin 500mg', ATV: 'Atorvastatin 20mg', MET: 'Metformin 850mg', AZI: 'Azithromycin 250mg' };

export const SCENARIOS = ['clone', 'spoilage', 'diversion'];

/** Simulated exposure estimate: units of suspect stock per affected pharmacy city. */
function estimateImpact(nodeIds) {
  const cities = nodeIds
    .filter((id) => byId[id].type === 'pharmacy')
    .map((id) => ({ nodeId: id, city: byId[id].city, pharmacy: byId[id].label, units: (400 + Math.floor(Math.random() * 800)) }));
  const rounded = cities.map((c) => ({ ...c, units: Math.round(c.units / 10) * 10 }));
  return { simulated: true, cities: rounded, estimatedFakeUnits: rounded.reduce((a, c) => a + c.units, 0) };
}

/** Shrink payloads so the terminal stays readable. */
function summarize(v, depth = 0) {
  if (Array.isArray(v)) {
    if (v.length && typeof v[0] === 'object' && v[0]?.type && v[0]?.severity) return v.map((f) => `${f.type}/${f.severity}`);
    if (v.length && typeof v[0] === 'object') return `[${v.length} items]`;
    return v.length > 4 ? `[${v.length} items]` : v;
  }
  if (v && typeof v === 'object') {
    if (depth > 2) return '{...}';
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, summarize(x, depth + 1)]));
  }
  if (typeof v === 'string' && v.length > 70) return `${v.slice(0, 67)}...`;
  return v;
}

export function createStore({ mcp, briefer, delay = sleep, getConfig = () => ({}) }) {
  const listeners = new Set();
  const logs = [];
  const history = []; // audit trail of recent scans (newest last)
  let historySeq = 0;
  const recent = []; // recent legitimate scans, used as background noise for detection
  let logSeq = 0;
  let scanSeq = 0;
  let blocked = 0;
  let scansTotal = 0;
  let incident = null;
  let busy = false;

  const isCompromised = () => !!incident && ['ANALYZING', 'BRIEFED'].includes(incident.phase);

  function snapshot() {
    const alerts = {};
    const rogueLinks = [];
    if (isCompromised()) {
      const rogue = incident.rogueDistributor?.id;
      if (rogue) alerts[rogue] = 'rogue';
      for (const id of incident.affectedNodeIds) {
        if (id !== rogue) alerts[id] = 'alert';
        if (rogue) rogueLinks.push([rogue, id]);
      }
    }
    return {
      status: isCompromised() ? 'COMPROMISED' : 'VERIFIED',
      blocked,
      scansTotal,
      mcp: { ...mcp.info },
      topology: { nodes: NODES, edges: EDGES },
      alerts,
      rogueLinks,
      busy,
      incident,
    };
  }

  const emit = (type, data) => listeners.forEach((fn) => fn({ type, data }));
  const pushState = () => emit('state', snapshot());

  function log(level, text) {
    const entry = { id: ++logSeq, ts: new Date().toISOString(), level, text };
    logs.push(entry);
    if (logs.length > 300) logs.shift();
    emit('log', entry);
  }

  /** Record a scan in the audit history. status: verified | cloned | flagged */
  function record(scan, product, status) {
    const entry = {
      id: ++historySeq, batchId: scan.batchId, product, city: scan.city,
      serial: scan.serial, ts: scan.ts, status,
    };
    history.push(entry);
    if (history.length > 200) history.shift();
    emit('history', entry);
  }

  function emitScan(scan, path, status) {
    emit('scan', { id: ++scanSeq, path, status, city: scan.city, batchId: scan.batchId });
  }

  const mkScan = (batchId, serial, nodePath, tsMs, extra = {}) => {
    const [, d, p] = nodePath;
    return {
      batchId, serial, signature: sign(batchId, serial),
      city: byId[p].city, nodeId: p, distributorId: d,
      ts: new Date(tsMs).toISOString(), tempC: +(4 + Math.random() * 2).toFixed(1),
      ...extra,
    };
  };

  function buildScenario(type) {
    const now = Date.now();
    const batchCode = rand(Object.keys(PRODUCTS));
    const prefix = `PG-${batchCode}-${hex(2)}`;
    if (type === 'clone') {
      const batchId = prefix;
      const serial = `SN-${hex(4)}`;
      const cities = shuffle(['P1', 'P2', 'P3', 'P4', 'P5', 'P6']).slice(0, 5);
      const scans = cities.map((p, i) => {
        const s = mkScan(batchId, serial, ['F2', 'D3', p], now - (5 - i) * 60000);
        if (i >= 3) s.signature = `FORGED${hex(13)}`;
        return s;
      });
      return {
        batchId, product: PRODUCTS[batchCode], scans, authorizedRoutes: {},
        pathOf: (s) => ['F2', 'D3', s.nodeId], scanStatus: 'rogue',
      };
    }
    if (type === 'spoilage') {
      const batchId = `PG-INS-${hex(2)}`;
      const temps = [5.1, 6.0, 9.4, 11.8, 13.2, 14.1];
      const scans = temps.map((t, i) =>
        mkScan(batchId, `SN-${hex(4)}`, ['F2', 'D4', i % 2 ? 'P1' : 'P3'], now - (6 - i) * 40 * 60000, { tempC: t }),
      );
      return {
        batchId, product: 'Insulin Glargine 100IU/mL', scans, authorizedRoutes: {},
        pathOf: (s) => ['F2', 'D4', s.nodeId], scanStatus: 'rogue',
      };
    }
    const batchId = `PG-TRM-${hex(2)}`;
    const scans = [
      mkScan(batchId, `SN-${hex(4)}`, ['F1', 'D1', 'P1'], now - 6 * 60000),
      ...['P5', 'P2', 'P5', 'P2'].map((p, i) => mkScan(batchId, `SN-${hex(4)}`, ['F1', 'D2', p], now - (5 - i) * 60000)),
    ];
    return {
      batchId, product: 'Tramadol 50mg', scans, authorizedRoutes: { [batchId]: ['D1'] },
      pathOf: (s) => ['F1', s.distributorId, s.nodeId],
      scanStatus: (s) => (s.distributorId === 'D1' ? 'verified' : 'rogue'),
    };
  }

  async function investigate(sc) {
    const rpc = (level, text) => log(level, text);
    try {
      log('agent', `Watchdog: anomalous telemetry on batch ${sc.batchId} (${incident.product}). Starting autonomous investigation.`);
      for (const s of sc.scans) {
        const st = typeof sc.scanStatus === 'function' ? sc.scanStatus(s) : sc.scanStatus;
        log('scan', `SCAN ${s.serial} ${s.batchId} @ ${s.city} via ${s.distributorId}${typeof s.tempC === 'number' ? ` ${s.tempC}C` : ''}`);
        emitScan(s, sc.pathOf(s), st);
        record(s, incident.product, st === 'verified' ? 'verified' : incident.type === 'clone' ? 'cloned' : 'flagged');
        await delay(350);
      }

      log('agent', 'Step 1/4: verify batch cryptography (MCP)');
      const crypto = await mcp.call('verify_batch_cryptography', { batchId: sc.batchId, scans: sc.scans }, summarize, rpc);
      incident.crypto = crypto;
      log('agent', crypto.invalid
        ? `Signature check: ${crypto.invalid}/${crypto.checked} scans FAILED HMAC verification.`
        : `Signature check: all ${crypto.checked} signatures valid. Product is genuine, so look at the routing and conditions.`);
      await delay(400);

      log('agent', 'Step 2/4: detect clone / cold-chain / diversion anomalies (MCP)');
      const detection = await mcp.call(
        'detect_clone_anomalies',
        { scans: [...recent.slice(-8), ...sc.scans], authorizedRoutes: sc.authorizedRoutes },
        summarize, rpc,
      );
      if (!detection.findings.length) {
        log('warn', 'No anomalies confirmed. Closing investigation.');
        incident = null;
        return;
      }
      const f = detection.findings[0];
      incident.findings = detection.findings;
      incident.severity = f.severity;
      incident.rogueDistributor = f.rogueDistributorId ? { id: f.rogueDistributorId, label: byId[f.rogueDistributorId].label, city: byId[f.rogueDistributorId].city } : null;
      incident.affectedNodeIds = [...new Set(detection.findings.flatMap((x) => x.affectedNodeIds))];
      incident.impact = estimateImpact(incident.affectedNodeIds);
      incident.phase = 'ANALYZING';
      log('warn', `${f.type} confirmed (${f.severity}). ${f.detail}`);
      pushState();
      await delay(400);

      log('agent', 'Step 3/4: generating AI forensic briefing');
      const briefing = await briefer(incident, getConfig());
      incident.briefing = briefing;
      log('agent', `Briefing ready (source: ${briefing.source}${briefing.fallbackReason ? `, Gemini unavailable: ${briefing.fallbackReason}` : ''}).`);
      incident.phase = 'BRIEFED';
      log('agent', 'Step 4/4: awaiting operator approval for global recall (quarantine_fake_batch).');
    } catch (err) {
      log('error', `Investigation failed: ${err.message}`);
      incident = null;
    } finally {
      busy = false;
      pushState();
    }
  }

  return {
    snapshot,
    logs: () => logs.slice(),
    history: () => history.slice(),
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    log,
    pushState,

    /** Normal verified telemetry. */
    tick() {
      const path = rand(PATHS);
      const batchId = `PG-${rand(Object.keys(PRODUCTS))}-${hex(2)}`;
      const serial = `SN-${hex(4)}`;
      const scan = mkScan(batchId, serial, path, Date.now());
      recent.push(scan);
      if (recent.length > 20) recent.shift();
      scansTotal += 1;
      log('scan', `SCAN ${serial} ${batchId} @ ${scan.city} via ${path[1]} OK`);
      emitScan(scan, path, 'verified');
      record(scan, PRODUCTS[batchId.split('-')[1]], 'verified');
      emit('counter', { scansTotal });
    },

    inject(type) {
      if (!SCENARIOS.includes(type)) throw Object.assign(new Error('Unknown scenario'), { status: 400 });
      if (busy || (incident && incident.phase !== 'RECALLED')) {
        throw Object.assign(new Error('An incident is already active. Execute the recall first.'), { status: 409 });
      }
      const sc = buildScenario(type);
      busy = true;
      incident = {
        id: `INC-${hex(3)}`,
        type, batchId: sc.batchId, product: sc.product,
        detectedAt: new Date().toISOString(),
        phase: 'INVESTIGATING', severity: null,
        findings: [], affectedNodeIds: [], rogueDistributor: null,
        crypto: null, briefing: null, quarantine: null, impact: null,
      };
      pushState();
      investigate(sc); // runs in the background; progress is streamed
      return incident;
    },

    async recall() {
      if (!incident || incident.phase !== 'BRIEFED') {
        throw Object.assign(new Error('No briefed incident to recall.'), { status: 409 });
      }
      if (busy) throw Object.assign(new Error('Recall already in progress.'), { status: 409 });
      busy = true;
      try {
        log('agent', `Operator approved global recall for ${incident.batchId}.`);
        const receipt = await mcp.call(
          'quarantine_fake_batch',
          { batchId: incident.batchId, reason: `${incident.findings[0].type}: ${incident.briefing.title}`, incidentId: incident.id },
          summarize, (l, t) => log(l, t),
        );
        incident.quarantine = receipt;
        incident.phase = 'RECALLED';
        incident.recalledAt = receipt.timestamp;
        blocked += 1;
        log('agent', `Batch ${incident.batchId} quarantined (${receipt.quarantineId}). Supply chain restored to VERIFIED.`);
      } finally {
        busy = false;
        pushState();
      }
      return incident;
    },
  };
}
