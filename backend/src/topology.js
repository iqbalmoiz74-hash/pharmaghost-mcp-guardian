export const NODES = [
  { id: 'F1', type: 'factory', label: 'Lahore Sundar Industrial Hub', city: 'Lahore', x: 90, y: 150 },
  { id: 'F2', type: 'factory', label: 'Karachi SITE Pharma Zone', city: 'Karachi', x: 90, y: 290 },
  { id: 'D1', type: 'distributor', label: 'MediCore Logistics', city: 'Faisalabad', x: 410, y: 70 },
  { id: 'D2', type: 'distributor', label: 'Arcturus Wholesale', city: 'Multan', x: 410, y: 170 },
  { id: 'D3', type: 'distributor', label: 'Nexus Parallel Trade', city: 'Peshawar', x: 410, y: 270 },
  { id: 'D4', type: 'distributor', label: 'Islamabad I-9 Cold-Chain Depot', city: 'Islamabad', x: 410, y: 370 },
  { id: 'P1', type: 'pharmacy', label: 'Shaheen Chemist', city: 'Lahore', x: 730, y: 50 },
  { id: 'P2', type: 'pharmacy', label: 'Clifton Care Pharmacy', city: 'Karachi', x: 730, y: 120 },
  { id: 'P3', type: 'pharmacy', label: 'Blue Area Pharmacy', city: 'Islamabad', x: 730, y: 190 },
  { id: 'P4', type: 'pharmacy', label: 'D-Ground Medicos', city: 'Faisalabad', x: 730, y: 260 },
  { id: 'P5', type: 'pharmacy', label: 'Cantt Health Store', city: 'Multan', x: 730, y: 330 },
  { id: 'P6', type: 'pharmacy', label: 'Saddar Drugstore', city: 'Peshawar', x: 730, y: 400 },
];

export const EDGES = [
  ['F1', 'D1'], ['F1', 'D2'], ['F2', 'D3'], ['F2', 'D4'],
  ['D1', 'P1'], ['D1', 'P4'], ['D2', 'P5'], ['D2', 'P2'],
  ['D3', 'P6'], ['D3', 'P3'], ['D4', 'P3'], ['D4', 'P1'],
];

export const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));

/** Legitimate supply paths [factory, distributor, pharmacy]. */
export const PATHS = EDGES.filter(([a]) => a.startsWith('D')).map(([d, p]) => {
  const f = EDGES.find(([, to]) => to === d)[0];
  return [f, d, p];
});
