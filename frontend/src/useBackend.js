import { useCallback, useEffect, useRef, useState } from 'react';

const MAX_LOGS = 300;

export function useBackend() {
  const [state, setState] = useState(null);
  const [logs, setLogs] = useState([]);
  const [history, setHistory] = useState([]);
  const [scans, setScans] = useState([]);
  const [online, setOnline] = useState(false);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(null);
  const timers = useRef(new Set());

  useEffect(() => {
    const es = new EventSource('/api/events');
    const parse = (fn) => (e) => fn(JSON.parse(e.data));
    es.onopen = () => setOnline(true);
    es.onerror = () => setOnline(false);
    es.addEventListener('init', parse((d) => { setState(d.state); setLogs(d.logs.slice(-MAX_LOGS)); setHistory(d.history.slice().reverse()); setOnline(true); }));
    es.addEventListener('state', parse(setState));
    es.addEventListener('counter', parse((d) => setState((s) => (s ? { ...s, ...d } : s))));
    es.addEventListener('log', parse((l) => setLogs((prev) => [...prev, l].slice(-MAX_LOGS))));
    es.addEventListener('history', parse((h) => setHistory((prev) => [h, ...prev].slice(0, 200))));
    es.addEventListener('scan', parse((s) => {
      setScans((prev) => [...prev.slice(-11), s]);
      const t = setTimeout(() => {
        setScans((prev) => prev.filter((x) => x.id !== s.id));
        timers.current.delete(t);
      }, 2000);
      timers.current.add(t);
    }));
    const active = timers.current;
    return () => { es.close(); active.forEach(clearTimeout); };
  }, []);

  const post = useCallback(async (url, key) => {
    setPending(key);
    setError(null);
    try {
      const res = await fetch(url, { method: 'POST' });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
    } catch (e) {
      setError(e.message);
    } finally {
      setPending(null);
    }
  }, []);

  return {
    state, logs, history, scans, online, error, pending,
    attack: (type) => post(`/api/attack/${type}`, type),
    recall: () => post('/api/recall', 'recall'),
  };
}
