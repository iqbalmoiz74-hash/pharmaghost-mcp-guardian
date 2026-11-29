import { useState } from 'react';
import { Landmark, MapPin, Boxes, ClipboardCopy, Check } from 'lucide-react';
import { buildRecallNotice, citiesOf, copyText } from '../recallNotice.js';

export default function RecallCard({ incident }) {
  const [state, setState] = useState('idle');
  if (!incident?.impact || !['ANALYZING', 'BRIEFED', 'RECALLED'].includes(incident.phase)) return null;

  const recalled = incident.phase === 'RECALLED';
  const cities = incident.impact.cities;

  const copy = async () => {
    try {
      await copyText(buildRecallNotice(incident));
      setState('copied');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 2000);
  };

  return (
    <section className={`glass p-4 ${recalled ? 'border-neon-emerald/40' : 'border-neon-crimson/40'}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-slate-300">
          <Landmark size={16} className="text-neon-cyan" /> DRAP Regulatory Recall Summary
        </h2>
        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wider ${recalled ? 'border-neon-emerald/50 text-neon-emerald' : 'border-neon-crimson/50 text-neon-crimson'}`}>
          {recalled ? 'QUARANTINED' : 'RECALL PENDING'}
        </span>
      </div>

      <div className="mb-3 flex items-center gap-3 rounded-xl border border-white/10 bg-black/30 p-3">
        <Boxes size={22} className="text-neon-crimson" />
        <div>
          <div className="font-mono text-2xl font-bold text-white">~{incident.impact.estimatedFakeUnits.toLocaleString('en-US')}</div>
          <div className="text-[11px] uppercase tracking-widest text-slate-400">
            Estimated fake units {recalled ? 'blocked' : 'to block'} (simulated)
          </div>
        </div>
      </div>

      <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
        <MapPin size={12} /> Affected cities ({citiesOf(incident).length})
      </div>
      <ul className="mb-3 divide-y divide-white/5 rounded-xl border border-white/10 text-sm">
        {cities.map((c) => (
          <li key={c.nodeId} className="flex items-center justify-between px-3 py-1.5">
            <span>{c.city} <span className="text-xs text-slate-500">· {c.pharmacy}</span></span>
            <span className="font-mono text-slate-300">~{c.units.toLocaleString('en-US')}</span>
          </li>
        ))}
      </ul>

      <button onClick={copy} className="btn w-full border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan hover:bg-neon-cyan/20">
        {state === 'copied' ? <Check size={16} /> : <ClipboardCopy size={16} />}
        {state === 'copied' ? 'Copied to clipboard' : state === 'failed' ? 'Copy failed. Select text manually' : 'Copy Recall Notice'}
      </button>
    </section>
  );
}
