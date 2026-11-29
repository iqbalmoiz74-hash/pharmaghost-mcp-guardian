function save(name, mime, text) {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const downloadJson = (incident) =>
  save(`pharmaghost-${incident.id}.json`, 'application/json', JSON.stringify(incident, null, 2));

export function downloadReport(incident) {
  const b = incident.briefing;
  const lines = [
    `# PharmaGhost Forensic Report ${incident.id}`,
    '',
    `- Batch: ${incident.batchId}`,
    `- Product: ${incident.product}`,
    `- Detected: ${incident.detectedAt}`,
    `- Severity: ${incident.severity ?? 'n/a'}`,
    `- Rogue node: ${incident.rogueDistributor ? `${incident.rogueDistributor.label} (${incident.rogueDistributor.id})` : 'n/a'}`,
    `- Status: ${incident.phase}`,
    '',
    '## Findings',
    ...incident.findings.map((f) => `- [${f.severity}] ${f.type}: ${f.detail}`),
    '',
    '## Cryptographic verification',
    incident.crypto ? `${incident.crypto.valid}/${incident.crypto.checked} signatures valid (${incident.crypto.verdict}).` : 'n/a',
    '',
    ...(b ? [
      `## AI briefing (${b.source})`, '', b.summary, '', '### Root cause', b.rootCause, '', '### Impact', b.impact, '',
      '### Recommended actions', ...b.actions.map((a, i) => `${i + 1}. ${a}`), '',
    ] : []),
    ...(incident.quarantine ? [
      '## Quarantine receipt',
      `- ID: ${incident.quarantine.quarantineId}`,
      `- Time: ${incident.quarantine.timestamp}`,
      ...incident.quarantine.actions.map((a) => `- ${a}`),
    ] : []),
  ];
  save(`pharmaghost-${incident.id}.md`, 'text/markdown', lines.join('\n'));
}
