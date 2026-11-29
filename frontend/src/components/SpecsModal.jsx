import { useEffect } from 'react';
import { X, Boxes, ListChecks, Wrench } from 'lucide-react';

const TOOLS = [
  ['verify_batch_cryptography', 'Recomputes the HMAC-SHA256 signature of every scanned serial and reports forged labels.'],
  ['detect_clone_anomalies', 'Finds one serial scanned in several cities within 30 minutes, cold-chain excursions, and scans outside the authorized route.'],
  ['quarantine_fake_batch', 'Revokes the batch serials, queues recall notices, and returns a quarantine receipt.'],
];

const SPEC = [
  ['Requirements', 'Detect cloned QR codes, cold-chain spoilage and warehouse diversion in live scan telemetry; explain the root cause; let an operator recall the batch.'],
  ['Design', 'React dashboard streams state over SSE from an Express API. The API acts as MCP client and calls a stdio MCP server for every verification, detection and quarantine step. Gemini writes the briefing, with a deterministic fallback.'],
  ['Tasks', 'MCP tools, telemetry store and scenario injectors, briefing generator, SSE API, graph, simulator, terminal, dossier and downloads.'],
];

export default function SpecsModal({ onClose }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Kiro specs and MCP architecture"
        className="glass scroll-thin max-h-[88vh] w-full max-w-3xl overflow-y-auto bg-[#0a1020]/95 p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Kiro Specs &amp; MCP Architecture</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"><X size={18} /></button>
        </div>

        <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-neon-cyan"><ListChecks size={15} /> Spec-driven development</h3>
        <div className="mb-5 space-y-2">
          {SPEC.map(([t, d]) => (
            <div key={t} className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm"><b className="text-white">{t}.</b> <span className="text-slate-300">{d}</span></div>
          ))}
          <p className="text-xs text-slate-400">Full documents: <span className="font-mono">.kiro/specs/pharmaghost/</span></p>
        </div>

        <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-neon-emerald"><Boxes size={15} /> Architecture</h3>
        <pre className="mb-5 overflow-x-auto rounded-xl border border-white/10 bg-black/50 p-3 font-mono text-[12px] leading-snug text-slate-300">{`React UI  <--SSE/REST-->  Express API (:3001)
                              |  MCP client (stdio, JSON-RPC 2.0)
                              v
                   PharmaGhost MCP Server
                   - verify_batch_cryptography
                   - detect_clone_anomalies
                   - quarantine_fake_batch
Express API --> Gemini (briefing) --fallback--> built-in analyzer`}</pre>

        <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-neon-cyan"><Wrench size={15} /> MCP tools</h3>
        <div className="space-y-2">
          {TOOLS.map(([n, d]) => (
            <div key={n} className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm">
              <code className="text-neon-cyan">{n}</code>
              <p className="text-slate-300">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
