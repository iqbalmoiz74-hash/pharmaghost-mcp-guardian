import { useMemo, useState } from 'react';
import { History, Search, SearchX } from 'lucide-react';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'verified', label: 'Verified' },
  { key: 'cloned', label: 'Cloned Fake' },
];

const BADGE = {
  verified: ['Verified', 'border-neon-emerald/50 bg-neon-emerald/10 text-neon-emerald'],
  cloned: ['Cloned Fake', 'border-neon-crimson/60 bg-neon-crimson/15 text-neon-crimson'],
  flagged: ['Flagged', 'border-amber-400/50 bg-amber-400/10 text-amber-300'],
};

const fmt = (ts) =>
  new Date(ts).toLocaleString('en-PK', { timeZone: 'Asia/Karachi', hour12: false, dateStyle: 'medium', timeStyle: 'medium' });

export default function AuditTable({ history }) {
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');

  const counts = useMemo(() => ({
    all: history.length,
    verified: history.filter((h) => h.status === 'verified').length,
    cloned: history.filter((h) => h.status === 'cloned').length,
  }), [history]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return history.filter((h) =>
      (tab === 'all' || h.status === tab) &&
      (!needle || [h.batchId, h.product, h.city].some((v) => v.toLowerCase().includes(needle))));
  }, [history, tab, q]);

  return (
    <section className="glass p-4">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-slate-300">
          <History size={16} className="text-neon-cyan" /> Batch Scan Audit History
        </h2>

        <div role="tablist" className="ml-auto flex gap-1 rounded-xl border border-white/10 bg-black/30 p-1">
          {TABS.map((t) => (
            <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${tab === t.key
                ? t.key === 'cloned' ? 'bg-neon-crimson/20 text-neon-crimson' : t.key === 'verified' ? 'bg-neon-emerald/20 text-neon-emerald' : 'bg-neon-cyan/20 text-neon-cyan'
                : 'text-slate-400 hover:text-white'}`}>
              {t.label} <span className="ml-1 font-mono opacity-70">{counts[t.key]}</span>
            </button>
          ))}
        </div>

        <label className="relative w-full sm:w-72">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Search batch, medicine or city"
            aria-label="Search scan history by batch ID, medicine name or city"
            className="w-full rounded-xl border border-white/10 bg-black/30 py-2 pl-9 pr-3 text-sm placeholder:text-slate-500 focus:border-neon-cyan/60 focus:outline-none focus:ring-1 focus:ring-neon-cyan/40" />
        </label>
      </div>

      <div className="scroll-thin max-h-96 overflow-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="sticky top-0 bg-[#070d1c] text-[11px] uppercase tracking-widest text-slate-400">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Batch ID</th>
              <th className="px-4 py-2.5 font-semibold">Medicine</th>
              <th className="px-4 py-2.5 font-semibold">City</th>
              <th className="px-4 py-2.5 font-semibold">Timestamp (PKT)</th>
              <th className="px-4 py-2.5 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {rows.map((h) => {
              const [label, cls] = BADGE[h.status] ?? BADGE.verified;
              return (
                <tr key={h.id} className={h.status === 'verified' ? 'hover:bg-white/[0.03]' : 'bg-neon-crimson/[0.04] hover:bg-neon-crimson/[0.08]'}>
                  <td className="px-4 py-2 font-mono text-slate-200">{h.batchId}</td>
                  <td className="px-4 py-2">{h.product}</td>
                  <td className="px-4 py-2">{h.city}</td>
                  <td className="px-4 py-2 font-mono text-xs text-slate-400">{fmt(h.ts)}</td>
                  <td className="px-4 py-2">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${cls}`}>{label}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && (
          <div className="flex flex-col items-center gap-2 p-8 text-sm text-slate-400">
            <SearchX size={22} />
            {history.length === 0 ? 'Waiting for scans...' : 'No scans match your filters.'}
          </div>
        )}
      </div>
      <p className="mt-2 text-xs text-slate-500">Showing {rows.length} of {history.length} most recent scans. Flagged = cold-chain or diversion anomaly (appears under All).</p>
    </section>
  );
}
