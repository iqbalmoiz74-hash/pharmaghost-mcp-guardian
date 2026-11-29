import { Network } from 'lucide-react';

const COLORS = { verified: '#10B981', rogue: '#F43F5E' };

function NodeShape({ node, alert }) {
  const bad = !!alert;
  const stroke = bad ? '#F43F5E' : node.type === 'pharmacy' ? '#10B981' : '#38BDF8';
  const fill = bad ? 'rgba(244,63,94,.18)' : 'rgba(6,10,18,.9)';
  const common = { stroke, strokeWidth: 2, fill, style: { filter: `drop-shadow(0 0 6px ${stroke})` } };
  const { x, y } = node;
  if (node.type === 'factory') return <rect x={x - 20} y={y - 20} width="40" height="40" rx="8" {...common} />;
  if (node.type === 'distributor') {
    const pts = [[0, -24], [22, -12], [22, 12], [0, 24], [-22, 12], [-22, -12]].map(([a, b]) => `${x + a},${y + b}`).join(' ');
    return <polygon points={pts} {...common} />;
  }
  return <circle cx={x} cy={y} r="17" {...common} />;
}

const Glyph = ({ node }) => (
  <text x={node.x} y={node.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#e2e8f0" className="select-none font-mono">
    {node.id}
  </text>
);

export default function SupplyGraph({ state, scans }) {
  if (!state) return <div className="glass p-6 text-slate-400">Connecting to telemetry...</div>;
  const { nodes, edges } = state.topology;
  const pos = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const rogueSet = new Set(state.rogueLinks.map(([a, b]) => `${a}-${b}`));
  const compromised = state.status === 'COMPROMISED';

  return (
    <section className={`glass p-4 transition-shadow ${compromised ? 'shadow-crimson border-neon-crimson/40' : ''}`}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-slate-300">
          <Network size={16} className="text-neon-cyan" /> Supply-Chain &amp; Clone Graph
        </h2>
        <div className="flex gap-3 text-[11px] text-slate-400">
          <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-neon-cyan" />Verified</span>
          <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-neon-emerald" />Pharmacy</span>
          <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-neon-crimson" />Anomaly</span>
        </div>
      </div>

      <svg viewBox="0 0 820 450" className="w-full" role="img" aria-label="Supply chain network graph">
        {[['FACTORIES', 90], ['DISTRIBUTORS', 410], ['PHARMACIES', 730]].map(([t, x]) => (
          <text key={t} x={x} y="14" textAnchor="middle" fontSize="10" letterSpacing="3" fill="#64748b">{t}</text>
        ))}

        {edges.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y}
            stroke={rogueSet.has(`${a}-${b}`) ? '#F43F5E' : 'rgba(56,189,248,.22)'} strokeWidth="1.5" />
        ))}

        {state.rogueLinks.map(([a, b]) => (
          <line key={`r-${a}-${b}`} className="rogue-link" x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y}
            stroke="#F43F5E" strokeWidth="2" opacity="0.9" />
        ))}

        {nodes.map((n) => {
          const al = state.alerts[n.id];
          return (
            <g key={n.id}>
              {al && (
                <>
                  {[0, 0.5].map((delay) => (
                    <circle key={delay} cx={n.x} cy={n.y} r="22" fill="none" stroke="#F43F5E" strokeWidth={al === 'rogue' ? 2.5 : 1.5}>
                      <animate attributeName="r" values={al === 'rogue' ? '24;56' : '20;36'} dur="1.5s" begin={`${delay}s`} repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.9;0" dur="1.5s" begin={`${delay}s`} repeatCount="indefinite" />
                    </circle>
                  ))}
                </>
              )}
              <NodeShape node={n} alert={al} />
              <Glyph node={n} />
              <text x={n.x} y={n.y + (n.type === 'distributor' ? 40 : 36)} textAnchor="middle" fontSize="10.5" fill={al ? '#fda4af' : '#cbd5e1'}>
                {n.type === 'pharmacy' ? n.city : n.label}
              </text>
              {al === 'rogue' && (
                <text x={n.x} y={n.y - 32} textAnchor="middle" fontSize="10" fontWeight="700" fill="#F43F5E">
                  ROGUE DISTRIBUTOR
                </text>
              )}
            </g>
          );
        })}

        {scans.map((s) => {
          const d = s.path.map((id, i) => `${i ? 'L' : 'M'}${pos[id].x},${pos[id].y}`).join(' ');
          const color = COLORS[s.status] || COLORS.verified;
          return (
            <circle key={s.id} r="5" fill={color} style={{ filter: `drop-shadow(0 0 6px ${color})` }}>
              <animateMotion dur="1.8s" path={d} fill="freeze" />
            </circle>
          );
        })}
      </svg>
    </section>
  );
}
