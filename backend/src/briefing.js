// Forensic briefing: Gemini first, deterministic fallback analyzer always available.
const TITLES = {
  CLONED_QR: 'Cloned QR / serial duplication',
  COLD_CHAIN_BREACH: 'Cold-chain spoilage',
  ROGUE_DIVERSION: 'Rogue warehouse diversion',
};

export function fallbackBriefing(incident) {
  const f = incident.findings[0];
  const d = incident.rogueDistributor;
  const who = d ? `${d.label} (${d.id})` : 'an unidentified distributor';
  const common = {
    CLONED_QR: () => ({
      summary: `Serial ${f.serial} of batch ${incident.batchId} (${incident.product}) was scanned in ${f.cities.length} cities within ${f.windowMinutes} minutes. A single physical pack cannot be in these places at once, so the QR code was copied onto counterfeit packs.`,
      rootCause: `All duplicate scans route through ${who}, a parallel-trade distributor with no contract for this batch. ${incident.crypto.invalid} of ${incident.crypto.checked} scans also fail HMAC verification, which shows forged labels were printed in bulk.`,
      impact: `Counterfeit ${incident.product} is reaching patients in ${f.cities.join(', ')}. Efficacy and safety are unknown.`,
      actions: [
        `Quarantine batch ${incident.batchId} and revoke its serial registry entries`,
        `Suspend ${who} and freeze open purchase orders`,
        `Notify pharmacies in ${f.cities.join(', ')} to pull stock and retain packs for lab testing`,
        'File a counterfeit-medicine report with the regulator',
      ],
    }),
    COLD_CHAIN_BREACH: () => ({
      summary: `Batch ${incident.batchId} (${incident.product}) logged ${f.excursionCount} temperature excursions outside ${f.allowedRangeC[0]}-${f.allowedRangeC[1]} C, peaking at ${f.peakTempC} C.`,
      rootCause: `The excursions occurred at ${who}, which points to refrigeration failure or an unmonitored hold during storage or transfer. Signatures are valid, so the product is genuine but degraded.`,
      impact: `${incident.product} is temperature-sensitive. Potency may be reduced, so dosing could be ineffective or unsafe.`,
      actions: [
        `Quarantine batch ${incident.batchId} immediately`,
        `Audit refrigeration logs and equipment at ${who}`,
        'Pull stock from downstream pharmacies and send retained samples for stability testing',
        'Request replacement stock from the manufacturer',
      ],
    }),
    ROGUE_DIVERSION: () => ({
      summary: `Batch ${incident.batchId} (${incident.product}) was scanned at ${who}, outside its authorized route (${f.authorizedRoute.join(' > ')}).`,
      rootCause: `${who} received stock without authorization. Signatures are valid, so the units are genuine and were most likely diverted from the legitimate channel to a gray market.`,
      impact: `Diverted ${incident.product} is outside regulated custody. This creates risk of abuse, tampering and loss of traceability.`,
      actions: [
        `Quarantine batch ${incident.batchId} and block further scans`,
        `Open a diversion investigation on ${who} and secure its warehouse records`,
        'Reconcile shipped versus received quantities on the authorized route',
        'Report to the controlled-substance regulator',
      ],
    }),
  }[f.type]();
  return { ...common, title: TITLES[f.type], source: 'fallback-analyzer' };
}

const SHAPE_OK = (b) =>
  b && typeof b.summary === 'string' && typeof b.rootCause === 'string' &&
  typeof b.impact === 'string' && Array.isArray(b.actions) && b.actions.length > 0;

export async function generateBriefing(incident, { apiKey, model = 'gemini-2.5-flash', timeoutMs = 10000 } = {}) {
  if (!apiKey) return { ...fallbackBriefing(incident), source: 'fallback-analyzer' };
  try {
    const prompt = `You are a pharmaceutical supply-chain forensic analyst. Using ONLY the evidence below, write a concise briefing.
Return JSON: {"summary": string, "rootCause": string, "impact": string, "actions": string[3-5]}.
Evidence: ${JSON.stringify({
      batchId: incident.batchId,
      product: incident.product,
      findings: incident.findings,
      crypto: incident.crypto,
      rogueDistributor: incident.rogueDistributor,
    })}`;
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
        }),
        signal: AbortSignal.timeout(timeoutMs),
      },
    );
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') ?? '';
    const parsed = JSON.parse(text.replace(/^```json\s*|\s*```$/g, ''));
    if (!SHAPE_OK(parsed)) throw new Error('unexpected Gemini response shape');
    return {
      title: TITLES[incident.findings[0].type],
      summary: parsed.summary,
      rootCause: parsed.rootCause,
      impact: parsed.impact,
      actions: parsed.actions.map(String).slice(0, 6),
      source: `gemini:${model}`,
    };
  } catch (err) {
    const fb = fallbackBriefing(incident);
    fb.fallbackReason = err.message;
    return fb;
  }
}
