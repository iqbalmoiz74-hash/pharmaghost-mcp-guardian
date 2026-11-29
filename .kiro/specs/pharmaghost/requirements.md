# Requirements

1. As a security analyst, I see a live supply-chain graph (factories, distributors, pharmacies) with scan pulses, so I can watch telemetry in real time.
2. As an analyst, I can inject a cloned-QR batch (5 cities), cold-chain spoilage, or rogue warehouse diversion, so I can test detection.
3. As an analyst, I see every MCP JSON-RPC call and AI investigation step in a live terminal.
4. As an analyst, I receive an AI root-cause briefing, can execute a global recall that restores the verified status, and can download the forensic JSON or report.
5. The system works offline: when `GEMINI_API_KEY` is missing or Gemini fails, a built-in analyzer writes the briefing.

## Acceptance criteria
- Each attack sets status to COUNTERFEIT CLONE DETECTED within about 5 seconds and highlights the rogue distributor.
- Recall calls `quarantine_fake_batch`, restores SUPPLY CHAIN VERIFIED and increments the blocked counter.
- A second attack is rejected (HTTP 409) while an incident is unresolved.
