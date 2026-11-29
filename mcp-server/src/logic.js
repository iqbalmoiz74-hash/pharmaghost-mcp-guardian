// Pure, dependency-free detection logic shared by the MCP server and the backend.
import { createHmac, timingSafeEqual } from 'node:crypto';

const SECRET = () => process.env.PHARMAGHOST_SECRET || 'pharmaghost-demo-secret';

/** Deterministic batch/serial signature (HMAC-SHA256, first 32 hex chars). */
export function sign(batchId, serial) {
  return createHmac('sha256', SECRET()).update(`${batchId}:${serial}`).digest('hex').slice(0, 32);
}

function safeEqualHex(a, b) {
  const x = Buffer.from(String(a), 'utf8');
  const y = Buffer.from(String(b), 'utf8');
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Verify the HMAC signature on every scan of a batch. */
export function verifyBatchCryptography({ batchId, scans }) {
  const invalidSerials = new Set();
  let valid = 0;
  for (const s of scans) {
    if (safeEqualHex(sign(batchId, s.serial), s.signature)) valid += 1;
    else invalidSerials.add(s.serial);
  }
  const invalid = scans.length - valid;
  return {
    batchId,
    algorithm: 'HMAC-SHA256',
    checked: scans.length,
    valid,
    invalid,
    invalidSerials: [...invalidSerials],
    verdict: invalid === 0 ? 'AUTHENTIC' : 'FORGED_SIGNATURES',
  };
}

const CLONE_WINDOW_MS = 30 * 60 * 1000;

const mostFrequent = (arr) => {
  const counts = new Map();
  for (const v of arr) counts.set(v, (counts.get(v) || 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
};

/**
 * Detect cloned serials (same serial in several cities inside a short window),
 * cold-chain excursions and diversion outside the authorized route.
 */
export function detectCloneAnomalies({
  scans,
  authorizedRoutes = {},
  minTempC = 2,
  maxTempC = 8,
}) {
  const findings = [];
  const cloneSerials = new Set();

  // 1. Clone: one serial, >=2 distinct cities within the window.
  const bySerial = new Map();
  for (const s of scans) {
    if (!bySerial.has(s.serial)) bySerial.set(s.serial, []);
    bySerial.get(s.serial).push(s);
  }
  for (const [serial, group] of bySerial) {
    const cities = [...new Set(group.map((g) => g.city))];
    if (cities.length < 2) continue;
    const times = group.map((g) => Date.parse(g.ts));
    if (Math.max(...times) - Math.min(...times) > CLONE_WINDOW_MS) continue;
    cloneSerials.add(serial);
    findings.push({
      type: 'CLONED_QR',
      severity: cities.length >= 4 ? 'CRITICAL' : 'HIGH',
      batchId: group[0].batchId,
      serial,
      cities,
      scanCount: group.length,
      windowMinutes: Math.round((Math.max(...times) - Math.min(...times)) / 60000),
      rogueDistributorId: mostFrequent(group.map((g) => g.distributorId)),
      affectedNodeIds: [...new Set(group.map((g) => g.nodeId))],
      detail: `Serial ${serial} scanned in ${cities.length} cities (${cities.join(', ')}) within ${Math.max(1, Math.round((Math.max(...times) - Math.min(...times)) / 60000))} min. Physically impossible.`,
    });
  }

  // 2. Cold chain: repeated temperature excursions per batch.
  const byBatch = new Map();
  for (const s of scans) {
    if (!byBatch.has(s.batchId)) byBatch.set(s.batchId, []);
    byBatch.get(s.batchId).push(s);
  }
  for (const [batchId, group] of byBatch) {
    const bad = group.filter((g) => typeof g.tempC === 'number' && (g.tempC > maxTempC || g.tempC < minTempC));
    if (bad.length < 2) continue;
    const peak = Math.max(...bad.map((b) => b.tempC));
    findings.push({
      type: 'COLD_CHAIN_BREACH',
      severity: peak > maxTempC + 3 ? 'CRITICAL' : 'HIGH',
      batchId,
      excursionCount: bad.length,
      peakTempC: peak,
      allowedRangeC: [minTempC, maxTempC],
      rogueDistributorId: mostFrequent(bad.map((b) => b.distributorId)),
      affectedNodeIds: [...new Set(bad.map((b) => b.nodeId))],
      detail: `${bad.length} scans outside ${minTempC}-${maxTempC} C, peak ${peak} C. Potency cannot be assured.`,
    });
  }

  // 3. Diversion: scanned via a distributor outside the batch's authorized route.
  for (const [batchId, group] of byBatch) {
    const route = authorizedRoutes[batchId];
    if (!route) continue;
    const off = group.filter((g) => !cloneSerials.has(g.serial) && !route.includes(g.distributorId));
    if (off.length === 0) continue;
    findings.push({
      type: 'ROGUE_DIVERSION',
      severity: 'HIGH',
      batchId,
      authorizedRoute: route,
      scanCount: off.length,
      rogueDistributorId: mostFrequent(off.map((o) => o.distributorId)),
      affectedNodeIds: [...new Set(off.map((o) => o.nodeId))],
      detail: `${off.length} scans routed via ${mostFrequent(off.map((o) => o.distributorId))}, which is not in the authorized route (${route.join(' > ')}).`,
    });
  }

  return {
    scanned: scans.length,
    anomalyCount: findings.length,
    findings,
    verdict: findings.length ? 'ANOMALIES_DETECTED' : 'CLEAN',
  };
}

/** Quarantine a batch and produce a recall receipt. */
export function quarantineFakeBatch({ batchId, reason, incidentId }) {
  const ts = new Date().toISOString();
  const quarantineId = `QRN-${createHmac('sha256', SECRET()).update(`${batchId}:${ts}`).digest('hex').slice(0, 8).toUpperCase()}`;
  return {
    quarantineId,
    batchId,
    incidentId: incidentId ?? null,
    reason,
    status: 'QUARANTINED',
    timestamp: ts,
    actions: [
      'Batch serials revoked in verification registry',
      'Recall notices queued to all downstream distributors and pharmacies',
      'Regulator notification drafted',
    ],
  };
}
