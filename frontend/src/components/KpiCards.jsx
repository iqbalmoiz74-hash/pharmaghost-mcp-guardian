import { useMemo } from 'react';
import { PackageSearch, MapPinned, ShieldX, Gauge } from 'lucide-react';

const TONES = {
  emerald: { card: 'from-neon-emerald/15 to-transparent border-neon-emerald/25 hover:border-neon-emerald/50', badge: 'bg-neon-emerald/15 text-neon-emerald border-neon-emerald/30' },
  cyan: { card: 'from-neon-cyan/15 to-transparent border-neon-cyan/25 hover:border-neon-cyan/50', badge: 'bg-neon-cyan/15 text-neon-cyan border-neon-cyan/30' },
  crimson: { card: 'from-neon-crimson/15 to-transparent border-neon-crimson/25 hover:border-neon-crimson/50', badge: 'bg-neon-crimson/15 text-neon-crimson border-neon-crimson/30' },
};

function Kpi({ tone, Icon, label, value, unit, hint }) {
  const t = TONES[tone];
  return (
    <div className={`group flex items-center gap-4 rounded-2xl border bg-gradient-to-br p-4 backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 ${t.card}`}>
      <div className={`rounded-xl border p-3 transition group-hover:scale-105 ${t.badge}`}>
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">{label}</div>
        <div className="flex items-baseline gap-1">
          <span className="font-mono text-2xl font-bold leading-tight text-white" aria-live="polite">{value}</span>
          {unit && <span className="text-xs text-slate-400">{unit}</span>}
        </div>
        <div className="truncate text-[11px] text-slate-500">{hint}</div>
      </div>
    </div>
  );
}

export default function KpiCards({ state, history, logs }) {
  const batches = useMemo(() => new Set(history.map((h) => h.batchId)).size, [history]);

  // Latest MCP round-trip time, read from the `_ms` field in the JSON-RPC response log.
  const latency = useMemo(() => {
    for (let i = logs.length - 1; i >= 0; i -= 1) {
      if (logs[i].level !== 'rpc-res') continue;
      const m = /"_ms":(\d+)/.exec(logs[i].text);
      if (m) return Number(m[1]);
    }
    return null;
  }, [logs]);

  const nodes = state?.topology.nodes ?? [];
  const cities = new Set(nodes.map((n) => n.city)).size;
  const alerts = Object.keys(state?.alerts ?? {}).length;

  return (
    <section aria-label="System health" className="mx-auto mt-4 grid max-w-[1500px] grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Kpi tone="emerald" Icon={PackageSearch} label="Total Batches Monitored" value={batches} hint={`${state?.scansTotal ?? 0} routine scans verified`} />
      <Kpi tone="cyan" Icon={MapPinned} label="Active Pakistani Hubs" value={nodes.length} hint={`Across ${cities} cities${alerts ? `, ${alerts} on alert` : ''}`} />
      <Kpi tone="crimson" Icon={ShieldX} label="Fake Clones Intercepted" value={state?.blocked ?? 0} hint="Batches quarantined this session" />
      <Kpi tone="cyan" Icon={Gauge} label="MCP Server Latency" value={latency ?? '--'} unit={latency === null ? '' : 'ms'} hint={latency === null ? 'Awaiting first MCP call' : 'Last tool call round-trip'} />
    </section>
  );
}
