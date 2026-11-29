import { ShieldCheck, ShieldAlert, Plug, PlugZap, Ban, BookOpen, Radar } from 'lucide-react';

export default function Header({ state, online, onOpenSpecs }) {
  const compromised = state?.status === 'COMPROMISED';
  const mcp = state?.mcp;
  const mcpOk = online && mcp?.connected;

  return (
    <header className="glass sticky top-3 z-20 mx-auto flex max-w-[1500px] flex-wrap items-center gap-3 px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="rounded-xl border border-neon-cyan/40 bg-neon-cyan/10 p-2 text-neon-cyan shadow-cyan">
          <Radar size={22} />
        </div>
        <div>
          <h1 className="text-lg font-bold leading-tight tracking-wide">PharmaGhost</h1>
          <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Counterfeit &amp; clone batch hunter</p>
        </div>
      </div>

      <div className="ml-auto flex flex-wrap items-center gap-2">
        {compromised ? (
          <span role="status" className="alarm inline-flex items-center gap-2 rounded-full border border-neon-crimson/60 bg-neon-crimson/15 px-3 py-1.5 text-xs font-bold tracking-wider text-neon-crimson">
            <ShieldAlert size={15} className="animate-pulse" /> COUNTERFEIT CLONE DETECTED
          </span>
        ) : (
          <span role="status" className="inline-flex items-center gap-2 rounded-full border border-neon-emerald/50 bg-neon-emerald/10 px-3 py-1.5 text-xs font-bold tracking-wider text-neon-emerald">
            <ShieldCheck size={15} /> SUPPLY CHAIN VERIFIED
          </span>
        )}

        <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold tracking-wide ${mcpOk ? 'border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan' : 'border-slate-600 bg-slate-700/30 text-slate-400'}`}>
          {mcpOk ? <PlugZap size={15} /> : <Plug size={15} />}
          {mcpOk ? `MCP Server: CONNECTED (${mcp.tools.length} Tools)` : 'MCP Server: OFFLINE'}
        </span>

        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold">
          <Ban size={15} className="text-neon-crimson" />
          Fake Batches Blocked:
          <span className="font-mono text-sm text-white" aria-live="polite">{state?.blocked ?? 0}</span>
        </span>

        <button onClick={onOpenSpecs} className="btn border-white/15 bg-white/5 text-slate-200 hover:border-neon-cyan/50 hover:text-neon-cyan">
          <BookOpen size={15} /> View Kiro Specs &amp; MCP Architecture
        </button>
      </div>
    </header>
  );
}
