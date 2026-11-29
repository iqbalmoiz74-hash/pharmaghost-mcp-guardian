import { FileSearch, Loader2, Siren, Download, FileText, CheckCircle2, Sparkles } from 'lucide-react';
import { downloadJson, downloadReport } from '../download.js';

const Block = ({ title, children }) => (
  <div>
    <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-slate-400">{title}</h3>
    <div className="text-sm leading-relaxed text-slate-200">{children}</div>
  </div>
);

export default function Dossier({ state, pending, onRecall }) {
  const inc = state?.incident;
  const b = inc?.briefing;
  const working = inc && ['INVESTIGATING', 'ANALYZING'].includes(inc.phase);
  const recalled = inc?.phase === 'RECALLED';

  return (
    <section className="glass p-4">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-slate-300">
        <FileSearch size={16} className="text-neon-cyan" /> AI Forensic Dossier
      </h2>

      {!inc && (
        <p className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-400">
          No active incident. Launch an attack from the simulator to start an autonomous investigation.
        </p>
      )}

      {inc && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-slate-400">Compromised batch ID</div>
              <div className={`font-mono text-xl font-bold ${recalled ? 'text-neon-emerald' : 'text-neon-crimson'}`}>{inc.batchId}</div>
              <div className="text-xs text-slate-400">{inc.product} · {inc.id}</div>
            </div>
            <span className={`rounded-full border px-3 py-1 text-xs font-bold tracking-wider ${recalled ? 'border-neon-emerald/50 text-neon-emerald' : 'border-neon-crimson/50 text-neon-crimson'}`}>
              {recalled ? 'QUARANTINED' : inc.severity ? `${inc.severity} · ${inc.phase}` : inc.phase}
            </span>
          </div>

          {working && !b && (
            <div className="flex items-center gap-2 rounded-xl border border-neon-cyan/30 bg-neon-cyan/5 p-3 text-sm text-neon-cyan">
              <Loader2 size={16} className="animate-spin" /> AI agent is investigating...
            </div>
          )}

          {inc.rogueDistributor && (
            <Block title="Rogue node">{inc.rogueDistributor.label} ({inc.rogueDistributor.id})</Block>
          )}

          {inc.findings.length > 0 && (
            <Block title="Evidence">
              <ul className="list-disc space-y-1 pl-5 text-slate-300">
                {inc.findings.map((f, i) => <li key={i}>{f.detail}</li>)}
              </ul>
            </Block>
          )}

          {b && (
            <>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Sparkles size={12} /> Briefing source: {b.source.startsWith('gemini') ? `Google ${b.source.replace('gemini:', 'Gemini ')}` : 'built-in fallback analyzer'}
              </div>
              <Block title="Root-cause briefing">{b.summary}</Block>
              <Block title="Root cause">{b.rootCause}</Block>
              <Block title="Patient impact">{b.impact}</Block>
              <Block title="Recommended actions">
                <ol className="list-decimal space-y-1 pl-5 text-slate-300">{b.actions.map((a, i) => <li key={i}>{a}</li>)}</ol>
              </Block>
            </>
          )}

          {recalled && inc.quarantine && (
            <div className="flex items-start gap-2 rounded-xl border border-neon-emerald/40 bg-neon-emerald/10 p-3 text-sm text-emerald-200">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <div>
                Global recall executed. Receipt <span className="font-mono">{inc.quarantine.quarantineId}</span>. Supply chain restored.
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 pt-1">
            {!recalled && (
              <button onClick={onRecall} disabled={inc.phase !== 'BRIEFED' || state.busy || !!pending}
                className="btn border-neon-crimson/60 bg-neon-crimson/20 text-white hover:bg-neon-crimson/30 hover:shadow-crimson">
                {pending === 'recall' ? <Loader2 size={16} className="animate-spin" /> : <Siren size={16} />}
                Execute Global Recall &amp; Quarantine
              </button>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => downloadJson(inc)} disabled={!b} className="btn border-white/15 bg-white/5 hover:border-neon-cyan/50">
                <Download size={15} /> Forensic JSON
              </button>
              <button onClick={() => downloadReport(inc)} disabled={!b} className="btn border-white/15 bg-white/5 hover:border-neon-cyan/50">
                <FileText size={15} /> Report (.md)
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
