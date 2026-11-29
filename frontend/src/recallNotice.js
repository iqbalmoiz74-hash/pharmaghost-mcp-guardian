const TYPE_LABEL = {
  CLONED_QR: 'Cloned QR / counterfeit labels',
  COLD_CHAIN_BREACH: 'Cold-chain breach (temperature excursion)',
  ROGUE_DIVERSION: 'Unauthorized diversion',
};

export const citiesOf = (inc) => [...new Set((inc?.impact?.cities ?? []).map((c) => c.city))];

export function buildRecallNotice(inc) {
  const f = inc.findings[0];
  const recalled = inc.phase === 'RECALLED';
  const cities = inc.impact?.cities ?? [];
  const lines = [
    'DRAP PRODUCT RECALL NOTICE (DRAFT)',
    'Drug Regulatory Authority of Pakistan (DRAP)',
    'Prepared by PharmaGhost for regulator review. Unit counts are simulated estimates.',
    '',
    `Reference: PG/${inc.id}`,
    `Date: ${new Date(inc.recalledAt ?? Date.now()).toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })} PKT`,
    `Status: ${recalled ? `QUARANTINED (${inc.quarantine?.quarantineId})` : 'RECALL PENDING'}`,
    '',
    `Product: ${inc.product}`,
    `Batch No.: ${inc.batchId}`,
    `Reason: ${TYPE_LABEL[f.type] ?? f.type} (${f.severity})`,
    `Suspect distributor: ${inc.rogueDistributor ? `${inc.rogueDistributor.label} (${inc.rogueDistributor.city})` : 'Not identified'}`,
    `Affected cities: ${citiesOf(inc).join(', ')}`,
    ...cities.map((c) => `  - ${c.city}: ~${c.units.toLocaleString('en-US')} units (${c.pharmacy})`),
    `Estimated fake units ${recalled ? 'blocked' : 'to block'}: ~${(inc.impact?.estimatedFakeUnits ?? 0).toLocaleString('en-US')}`,
    '',
    'Required action:',
    '1. Stop sale and dispensing of this batch immediately.',
    '2. Quarantine remaining stock and keep samples for laboratory testing.',
    '3. Report stock on hand to the nearest DRAP office.',
    '4. Do not return stock to the supplier without DRAP instruction.',
  ];
  return lines.join('\n');
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand('copy');
  ta.remove();
  if (!ok) throw new Error('Clipboard unavailable');
}
