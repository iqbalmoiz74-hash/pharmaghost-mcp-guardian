import { Copy, Thermometer, Truck, Skull, Loader2 } from 'lucide-react';

const ATTACKS = [
  { type: 'clone', label: 'Inject Cloned QR Batch (5 Cities)', Icon: Copy },
  { type: 'spoilage', label: 'Inject Cold-Chain Spoilage', Icon: Thermometer },
  { type: 'diversion', label: 'Inject Rogue Warehouse Diversion', Icon: Truck },
];

export default function AttackPanel({ state, pending, error, onAttack }) {
  const incident = state?.incident;
  const locked = !state || state.busy || (incident && incident.phase !== 'RECALLED');

  return (
    <section className="glass p-4">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-slate-300">
        <Skull size={16} className="text-neon-crimson" /> Attack Simulator
      </h2>
      <div className="flex flex-col gap-2">
        {ATTACKS.map(({ type, label, Icon }) => (
          <button key={type} onClick={() => onAttack(type)} disabled={locked || !!pending}
            className="btn justify-start border-neon-crimson/40 bg-neon-crimson/10 text-rose-200 hover:bg-neon-crimson/20 hover:shadow-crimson">
            {pending === type ? <Loader2 size={16} className="animate-spin" /> : <Icon size={16} />}
            {label}
          </button>
        ))}
      </div>
      {locked && state && <p className="mt-3 text-xs text-slate-400">An incident is in progress. Execute the recall to re-arm the simulator.</p>}
      {error && <p role="alert" className="mt-3 rounded-lg border border-neon-crimson/40 bg-neon-crimson/10 px-3 py-2 text-xs text-rose-200">{error}</p>}
    </section>
  );
}
