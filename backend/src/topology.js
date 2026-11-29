export const NODES = [
  { id: 'F1', type: 'factory', label: 'Helix Pharma Works', city: 'Basel', x: 90, y: 150 },
  { id: 'F2', type: 'factory', label: 'Cobalt BioLabs', city: 'Hyderabad', x: 90, y: 290 },
  { id: 'D1', type: 'distributor', label: 'MediCore Logistics', city: 'Mumbai Hub', x: 410, y: 70 },
  { id: 'D2', type: 'distributor', label: 'Arcturus Wholesale', city: 'Delhi Hub', x: 410, y: 170 },
  { id: 'D3', type: 'distributor', label: 'Nexus Parallel Trade', city: 'Unknown', x: 410, y: 270 },
  { id: 'D4', type: 'distributor', label: 'Harbor Cold Storage', city: 'Chennai Port', x: 410, y: 370 },
  { id: 'P1', type: 'pharmacy', label: 'CityCare Pharmacy', city: 'Mumbai', x: 730, y: 50 },
  { id: 'P2', type: 'pharmacy', label: 'LifeLine Chemists', city: 'Delhi', x: 730, y: 120 },
  { id: 'P3', type: 'pharmacy', label: 'WellSpring Rx', city: 'Bengaluru', x: 730, y: 190 },
  { id: 'P4', type: 'pharmacy', label: 'Apex Health', city: 'Chennai', x: 730, y: 260 },
  { id: 'P5', type: 'pharmacy', label: 'Greenleaf Pharmacy', city: 'Kolkata', x: 730, y: 330 },
  { id: 'P6', type: 'pharmacy', label: 'Harmony Drugstore', city: 'Pune', x: 730, y: 400 },
];

export const EDGES = [
  ['F1', 'D1'], ['F1', 'D2'], ['F2', 'D3'], ['F2', 'D4'],
  ['D1', 'P1'], ['D1', 'P2'], ['D2', 'P3'], ['D2', 'P4'],
  ['D3', 'P5'], ['D3', 'P6'], ['D4', 'P2'], ['D4', 'P3'],
];

export const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));

/** Legitimate supply paths [factory, distributor, pharmacy]. */
export const PATHS = EDGES.filter(([a]) => a.startsWith('D')).map(([d, p]) => {
  const f = EDGES.find(([, to]) => to === d)[0];
  return [f, d, p];
});
