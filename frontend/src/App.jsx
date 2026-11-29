import { useState } from 'react';
import Header from './components/Header.jsx';
import SupplyGraph from './components/SupplyGraph.jsx';
import AttackPanel from './components/AttackPanel.jsx';
import Terminal from './components/Terminal.jsx';
import Dossier from './components/Dossier.jsx';
import RecallCard from './components/RecallCard.jsx';
import AuditTable from './components/AuditTable.jsx';
import KpiCards from './components/KpiCards.jsx';
import Footer from './components/Footer.jsx';
import SpecsModal from './components/SpecsModal.jsx';
import { useBackend } from './useBackend.js';

export default function App() {
  const { state, logs, history, scans, online, error, pending, attack, recall } = useBackend();
  const [specs, setSpecs] = useState(false);

  return (
    <div className="min-h-screen p-3 md:p-5">
      <Header state={state} online={online} onOpenSpecs={() => setSpecs(true)} />
      {!online && (
        <div role="alert" className="mx-auto mt-3 max-w-[1500px] rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-sm text-amber-200">
          Cannot reach the PharmaGhost API on port 3001. Reconnecting...
        </div>
      )}
      <KpiCards state={state} history={history} logs={logs} />
      <main className="mx-auto mt-4 grid max-w-[1500px] gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <SupplyGraph state={state} scans={scans} />
          <Terminal logs={logs} />
        </div>
        <div className="space-y-4">
          <AttackPanel state={state} pending={pending} error={error} onAttack={attack} />
          <RecallCard incident={state?.incident} />
          <Dossier state={state} pending={pending} onRecall={recall} />
        </div>
      </main>
      <div className="mx-auto mt-4 max-w-[1500px]">
        <AuditTable history={history} />
      </div>
      <Footer />
      {specs && <SpecsModal onClose={() => setSpecs(false)} />}
    </div>
  );
}
