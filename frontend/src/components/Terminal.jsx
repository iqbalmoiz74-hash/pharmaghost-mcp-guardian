import { useEffect, useRef } from 'react';
import { Terminal as TerminalIcon } from 'lucide-react';

const STYLE = {
  'rpc-req': ['text-neon-cyan', '-> '],
  'rpc-res': ['text-neon-emerald', '<- '],
  agent: ['text-violet-300', 'AGENT '],
  warn: ['text-amber-300', 'ALERT '],
  error: ['text-neon-crimson', 'ERROR '],
  info: ['text-slate-300', 'INFO '],
  scan: ['text-slate-500', ''],
};

export default function Terminal({ logs }) {
  const box = useRef(null);
  const stick = useRef(true);

  useEffect(() => {
    const el = box.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [logs]);

  return (
    <section className="glass flex flex-col p-4">
      <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-slate-300">
        <TerminalIcon size={16} className="text-neon-emerald" /> Live MCP &amp; Agent Terminal
      </h2>
      <div
        ref={box}
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
        }}
        className="scroll-thin h-80 overflow-y-auto rounded-xl border border-white/10 bg-black/50 p-3 font-mono text-[12px] leading-relaxed"
      >
        {logs.map((l) => {
          const [cls, prefix] = STYLE[l.level] || STYLE.info;
          return (
            <div key={l.id} className={`${cls} break-all`}>
              <span className="mr-2 text-slate-600">{new Date(l.ts).toLocaleTimeString([], { hour12: false })}</span>
              {prefix}{l.text}
            </div>
          );
        })}
        {!logs.length && <div className="text-slate-600">Waiting for telemetry...</div>}
      </div>
    </section>
  );
}
